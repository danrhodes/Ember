import {
	App,
	Debouncer,
	Modal,
	Notice,
	PluginSettingTab,
	Setting,
	SettingDefinition,
	SettingDefinitionItem,
	SettingGroupItem,
	TFolder,
	debounce
} from 'obsidian';
import EmberPlugin from './main';
import { DEFAULT_SETTINGS, ExclusionRule, StorageMode, VisualizationMode } from './types';

type ExclusionType = ExclusionRule['type'];
type ImportStrategy = 'replace' | 'merge' | 'skip';

const EXCLUSION_TYPES: { type: ExclusionType; heading: string; desc: string }[] = [
	{ type: 'path', heading: 'Path exclusions', desc: 'Exact file or folder paths.' },
	{ type: 'glob', heading: 'Glob pattern exclusions', desc: 'Examples: *.md, drafts/**, **/*.tmp' },
	{ type: 'tag', heading: 'Tag exclusions', desc: 'Exclude files with specific frontmatter tags.' }
];

/**
 * EmberSettingTab
 *
 * Declarative settings (Obsidian 1.13+ getSettingDefinitions API), so every
 * setting is indexed by Obsidian's settings search.
 *
 * Control keys are dotted paths into EmberPlugin.settings, e.g.
 * "metricWeights.frequency" or "archival.enabled".
 */
export class EmberSettingTab extends PluginSettingTab {
	plugin: EmberPlugin;

	/** Row that shows the metric weight total; updated live as sliders move */
	private weightSumSetting: Setting | null = null;

	/** Import options are per-import choices, not persisted settings */
	private importStrategy: ImportStrategy = 'merge';
	private backupBeforeImport = true;

	/**
	 * Slider changes fire on every step. Settings are updated in memory right
	 * away; the save (which rewrites data.json and notifies every manager) is
	 * debounced and flushed when the settings tab closes.
	 */
	private readonly saveSoon: Debouncer<[], void> = debounce(
		() => { void this.plugin.saveSettings(); },
		400,
		true
	);

	constructor(app: App, plugin: EmberPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	hide(): void {
		this.saveSoon.run();
		super.hide();
	}

	// ===== Control value plumbing =====

	getControlValue(key: string): unknown {
		let node: unknown = this.plugin.settings;
		for (const part of key.split('.')) {
			if (node === null || typeof node !== 'object') return undefined;
			node = (node as Record<string, unknown>)[part];
		}
		return node;
	}

	setControlValue(key: string, value: unknown): void {
		const parts = key.split('.');
		const last = parts.pop();
		if (!last) return;

		let node = this.plugin.settings as unknown as Record<string, unknown>;
		for (const part of parts) {
			const next = node[part];
			if (next === null || typeof next !== 'object') return;
			node = next as Record<string, unknown>;
		}
		node[last] = value;

		if (key.startsWith('metricWeights.')) {
			this.weightSumSetting?.setDesc(this.getWeightSumText());
		}

		this.saveSoon();
		// Other rows' visible/disabled predicates may depend on this value
		this.refreshDomState();
	}

	// ===== Definitions =====

	getSettingDefinitions(): SettingDefinitionItem[] {
		return [
			...this.storageDefinitions(),
			...this.propertyStorageDefinitions(),
			...this.heatCalculationDefinitions(),
			this.decayDefinitions(),
			...this.visualizationDefinitions(),
			...this.exclusionDefinitions(),
			this.uiDefinitions(),
			...this.archivalDefinitions(),
			...this.exportImportDefinitions(),
			this.advancedDefinitions()
		];
	}

	private storageDefinitions(): SettingDefinitionItem[] {
		return [
			{
				type: 'group',
				heading: 'Storage',
				items: [
					{
						name: 'Storage mode',
						desc: 'Where to store heat data. JSON is recommended: it does not modify your notes.',
						control: {
							type: 'dropdown',
							key: 'storageMode',
							options: {
								[StorageMode.JSON_ONLY]: 'JSON only (recommended)',
								[StorageMode.PROPERTY_ONLY]: 'Frontmatter properties only',
								[StorageMode.BOTH]: 'Both JSON and properties'
							}
						}
					},
					{
						name: 'Property name',
						desc: 'Frontmatter property that holds the heat score when property storage is used.',
						aliases: ['frontmatter', 'dataview'],
						control: {
							type: 'text',
							key: 'propertyName',
							placeholder: DEFAULT_SETTINGS.propertyName,
							validate: (value) => {
								const name = value.trim();
								if (!name) return 'Enter a property name.';
								if (/[\s:#]/.test(name)) return 'Property names cannot contain spaces, colons or #.';
							}
						}
					},
					{
						name: 'Number of backups',
						desc: 'How many heat-data backup files to keep.',
						control: { type: 'slider', key: 'backupCount', min: 1, max: 10, step: 1 }
					}
				]
			}
		];
	}

	private propertyStorageDefinitions(): SettingDefinitionItem[] {
		const usesProperties = () => this.plugin.settings.storageMode !== StorageMode.JSON_ONLY;
		const propName = () => this.plugin.settings.propertyName;

		return [
			{
				type: 'group',
				heading: 'Property storage & Dataview',
				items: [
					{
						name: 'Migrate to properties',
						desc: 'Write the heat score of every tracked file to its frontmatter.',
						aliases: ['dataview', 'frontmatter'],
						render: (setting) => {
							setting.addButton(button => button
								.setButtonText('Migrate all')
								.setIcon('database')
								.onClick(() => {
									void this.plugin.getPropertyStorageManager().writeAllToProperties(true);
								}));
						}
					},
					{
						name: 'Remove all properties',
						desc: 'Remove the heat property from every file. JSON heat data is kept.',
						render: (setting) => {
							setting.addButton(button => button
								.setButtonText('Remove all')
								.setIcon('trash')
								.setDestructive()
								.onClick(() => {
									new ConfirmModal(
										this.app,
										'Remove heat properties?',
										`This removes the "${propName()}" property from every file in the vault. JSON heat data is kept.`,
										'Remove all',
										() => { void this.plugin.getPropertyStorageManager().removeAllProperties(true); }
									).open();
								}));
						}
					},
					{
						name: 'Conflict strategy',
						desc: 'How to resolve differences between JSON and property values.',
						control: {
							disabled: () => !usesProperties(),
							type: 'dropdown',
							key: 'conflictStrategy',
							options: {
								'json-wins': 'JSON wins (trust JSON data)',
								'property-wins': 'Property wins (trust properties)',
								'higher-wins': 'Higher wins (use max value)'
							}
						}
					},
					{
						name: 'Resolve conflicts',
						desc: 'Apply the conflict strategy now. Requires a storage mode that uses properties.',
						render: (setting) => {
							setting.addButton(button => button
								.setButtonText('Resolve')
								.setIcon('check-circle')
								.onClick(() => {
									if (!usesProperties()) {
										new Notice('Ember: switch the storage mode to one that uses properties first.');
										return;
									}
									void this.plugin.getPropertyStorageManager()
										.resolveConflicts(this.plugin.settings.conflictStrategy)
										.then((stats) => {
											new Notice(`Ember: ${stats.conflicts} conflicts found, ${stats.resolved} resolved.`);
										});
								}));
						}
					},
					{
						name: 'Dataview query examples',
						desc: 'Query heat data with Dataview once properties are written.',
						aliases: ['dataview', 'query'],
						render: (setting) => {
							setting.settingEl.addClass('ember-dataview-examples');
							const examples = setting.descEl.createDiv();
							examples.createEl('pre').createEl('code', {
								text: `TABLE ${propName()} AS "Heat"\nWHERE ${propName()} > 50\nSORT ${propName()} DESC\nLIMIT 10`
							});
							examples.createDiv({ text: 'Files with heat above 70:' });
							examples.createEl('pre').createEl('code', {
								text: `LIST\nWHERE ${propName()} > 70`
							});
						}
					}
				]
			}
		];
	}

	private heatCalculationDefinitions(): SettingDefinitionItem[] {
		const weight = (key: string, name: string, desc: string): SettingDefinition => ({
			name,
			desc,
			aliases: ['metric weight'],
			control: {
				type: 'slider',
				key: `metricWeights.${key}`,
				min: 0,
				max: 100,
				step: 5,
				displayFormat: (v) => `${v}%`
			}
		});

		return [
			{
				type: 'group',
				heading: 'Metric weights',
				items: [
					{
						name: 'Total weight',
						desc: 'How much each metric contributes to total heat. The weights should add up to 100.',
						searchable: false,
						render: (setting) => {
							setting.settingEl.addClass('ember-weight-sum');
							setting.setDesc(this.getWeightSumText());
							this.weightSumSetting = setting;
							return () => { this.weightSumSetting = null; };
						}
					},
					weight('frequency', 'Frequency weight', 'Weight of access count.'),
					weight('recency', 'Recency weight', 'Weight of recent access.'),
					weight('succession', 'Succession weight', 'Weight of quick returns to the same file.'),
					weight('duration', 'Duration weight', 'Weight of time spent in a file.'),
					weight('edits', 'Edit weight', 'Weight of edit count.')
				]
			},
			{
				type: 'group',
				heading: 'Heat increments',
				items: [
					{
						name: 'File open increment',
						desc: 'Heat added when opening a file.',
						control: { type: 'slider', key: 'heatIncrements.fileOpen', min: 1, max: 20, step: 1 }
					},
					{
						name: 'File edit increment',
						desc: 'Heat added when editing a file.',
						control: { type: 'slider', key: 'heatIncrements.fileEdit', min: 1, max: 30, step: 1 }
					},
					{
						name: 'Quick return increment',
						desc: 'Heat added when returning to the same file within 5 minutes.',
						control: { type: 'slider', key: 'heatIncrements.quickReturn', min: 1, max: 10, step: 1 }
					},
					{
						name: 'Favorite boost',
						desc: 'Extra heat for files marked as favorites.',
						aliases: ['manual boost', 'favorites'],
						control: { type: 'slider', key: 'manualBoostValue', min: 10, max: 100, step: 5 }
					}
				]
			}
		];
	}

	private decayDefinitions(): SettingDefinitionItem {
		return {
			type: 'group',
			heading: 'Decay',
			items: [
				{
					name: 'Decay interval',
					desc: 'Time between decay cycles.',
					aliases: ['cooling'],
					control: {
						type: 'slider', key: 'decayInterval', min: 5, max: 120, step: 5,
						displayFormat: (v) => `${v} min`
					}
				},
				{
					name: 'Decay rate',
					desc: 'Share of heat removed each cycle.',
					aliases: ['cooling'],
					control: {
						type: 'slider', key: 'decayRate', min: 1, max: 20, step: 1,
						displayFormat: (v) => `${v}%`
					}
				},
				{
					name: 'Differential decay',
					desc: 'Hot files cool faster than cold ones.',
					control: { type: 'toggle', key: 'differentialDecay' }
				},
				{
					name: 'Pause decay for favorites',
					desc: 'Favorite files do not lose heat over time.',
					control: { type: 'toggle', key: 'pauseDecayForFavorites' }
				},
				{
					name: 'Calculate decay while closed',
					desc: 'Apply decay for the time Obsidian was closed.',
					control: { type: 'toggle', key: 'calculateDecayWhileClosed' }
				}
			]
		};
	}

	private visualizationDefinitions(): SettingDefinitionItem[] {
		const isStandard = () => this.plugin.settings.visualizationMode === VisualizationMode.STANDARD;

		return [
			{
				type: 'group',
				heading: 'Visualization',
				items: [
					{
						name: 'Visualization mode',
						desc: 'How heat is shown. Minimal is an accessibility mode that uses only a subtle fade: hot notes stay at full opacity and cold notes fade, with no colors or icons.',
						aliases: ['accessibility', 'emergence', 'analytical', 'standard', 'minimal'],
						control: {
							type: 'dropdown',
							key: 'visualizationMode',
							options: {
								[VisualizationMode.MINIMAL]: 'Minimal (opacity only)',
								[VisualizationMode.STANDARD]: 'Standard (hot and cold colors)',
								[VisualizationMode.EMERGENCE]: 'Emergence (full gradient)',
								[VisualizationMode.ANALYTICAL]: 'Analytical (multi-dimensional)'
							}
						}
					},
					{
						name: 'Enable animations',
						desc: 'Smooth transitions and pulse effects.',
						aliases: ['motion'],
						control: { type: 'toggle', key: 'enableAnimations' }
					},
					{
						name: 'Visual opacity',
						desc: 'Strength of heat bars and glows.',
						control: {
							type: 'slider', key: 'opacity', min: 10, max: 100, step: 5,
							displayFormat: (v) => `${v}%`
						}
					},
					{
						name: 'Apply to file explorer',
						desc: 'Show heat in the file explorer.',
						control: { type: 'toggle', key: 'applyToFileExplorer' }
					},
					{
						name: 'Apply to tabs',
						desc: 'Show heat on tab headers.',
						control: { type: 'toggle', key: 'applyToTabs' }
					}
				]
			},
			{
				type: 'group',
				heading: 'Standard mode',
				visible: isStandard,
				items: [
					{
						name: 'Hot color',
						desc: 'Color for hot files.',
						control: { type: 'color', key: 'standardMode.hotColor', defaultValue: DEFAULT_SETTINGS.standardMode.hotColor }
					},
					{
						name: 'Cold color',
						desc: 'Color for cold files.',
						control: { type: 'color', key: 'standardMode.coldColor', defaultValue: DEFAULT_SETTINGS.standardMode.coldColor }
					},
					{
						name: 'Hot threshold',
						desc: 'The hottest files, as a share of all tracked files, are shown as hot.',
						control: {
							type: 'slider', key: 'standardMode.hotThreshold', min: 1, max: 50, step: 1,
							displayFormat: (v) => `top ${v}%`
						}
					},
					{
						name: 'Cold threshold',
						desc: 'The coldest files, as a share of all tracked files, are shown as cold.',
						control: {
							type: 'slider', key: 'standardMode.coldThreshold', min: 1, max: 50, step: 1,
							displayFormat: (v) => `bottom ${v}%`
						}
					}
				]
			}
		];
	}

	private exclusionDefinitions(): SettingDefinitionItem[] {
		const lists: SettingDefinitionItem[] = EXCLUSION_TYPES.map(({ type, heading, desc }) => {
			const rules = this.plugin.settings.exclusionRules.filter(r => r.type === type);
			const items: SettingGroupItem[] = rules.map((rule): SettingDefinition => ({
				id: `${type}:${rule.pattern}`,
				name: rule.pattern,
				aliases: ['exclusion', 'exclude'],
				render: (setting) => {
					setting.settingEl.addClass('ember-exclusion-item');
					setting.addToggle(toggle => toggle
						.setValue(rule.enabled)
						.setTooltip('Enabled')
						.onChange((value) => {
							rule.enabled = value;
							this.saveSoon();
						}));
				}
			}));

			return {
				type: 'list',
				id: `exclusions-${type}`,
				heading,
				cls: `ember-exclusion-list-${type}`,
				emptyState: `No ${type} exclusions. ${desc}`,
				items,
				addItem: {
					name: `Add ${type} exclusion`,
					action: () => this.addExclusion(type)
				},
				onDelete: (index) => {
					const rule = rules[index];
					if (!rule) return;
					this.plugin.settings.exclusionRules = this.plugin.settings.exclusionRules.filter(r => r !== rule);
					void this.plugin.saveSettings().then(() => this.update());
				}
			};
		});

		return [
			{
				type: 'group',
				heading: 'Exclusions',
				items: [
					{
						name: 'About exclusions',
						desc: 'Excluded files are not tracked. You can also right-click a file to exclude it.',
						searchable: false
					}
				]
			},
			...lists
		];
	}

	private uiDefinitions(): SettingDefinitionItem {
		return {
			type: 'group',
			heading: 'Interface',
			items: [
				{
					name: 'Show status bar',
					desc: 'Show the current file\'s heat in the status bar.',
					control: { type: 'toggle', key: 'showStatusBar' }
				},
				{
					name: 'Show ribbon icons',
					desc: 'Show Ember\'s view buttons in the left ribbon.',
					control: { type: 'toggle', key: 'showRibbonIcon' }
				},
				{
					name: 'Show heat in editor',
					desc: 'Show a heat banner under the note title.',
					control: { type: 'toggle', key: 'showHeatInEditor' }
				},
				{
					name: 'Use heat icons',
					desc: 'Show heat icons next to file names in the file explorer.',
					control: { type: 'toggle', key: 'useHeatIcons' }
				},
				{
					name: 'Color text with icons',
					desc: 'Also color file names when heat icons are on.',
					control: { type: 'toggle', key: 'colorTextWithIcons', disabled: () => !this.plugin.settings.useHeatIcons }
				},
				{
					name: 'Flame effect for max heat',
					desc: 'Show an animated flame on files at 100 heat.',
					control: { type: 'toggle', key: 'useFlameEffect' }
				},
				{
					name: 'Popular files count',
					desc: 'Number of files in the Popular files panel.',
					control: { type: 'slider', key: 'popularFilesCount', min: 5, max: 50, step: 5 }
				},
				{
					name: 'Hot files time window',
					desc: 'How far back the Hot files panel looks for recent activity.',
					control: {
						type: 'slider', key: 'hotFilesTimeWindow', min: 1, max: 30, step: 1,
						displayFormat: (v) => `${v} ${v === 1 ? 'day' : 'days'}`
					}
				},
				{
					name: 'Enable context menus',
					desc: 'Add Ember actions to the file right-click menu.',
					control: { type: 'toggle', key: 'enableContextMenus' }
				}
			]
		};
	}

	private archivalDefinitions(): SettingDefinitionItem[] {
		const archivalOff = () => !this.plugin.settings.archival.enabled;

		return [
			{
				type: 'group',
				heading: 'History snapshots',
				items: [
					{
						name: 'Enable snapshots',
						desc: 'Save periodic snapshots of heat data for the timeline and trend views.',
						aliases: ['archival', 'history', 'timeline'],
						control: { type: 'toggle', key: 'archival.enabled' }
					},
					{
						name: 'Snapshot frequency',
						desc: 'How often snapshots are taken automatically.',
						control: {
							disabled: archivalOff,
							type: 'dropdown',
							key: 'archival.snapshotFrequency',
							options: { hourly: 'Hourly', daily: 'Daily', weekly: 'Weekly' }
						}
					},
					{
						name: 'Retention period',
						desc: 'Snapshots older than this are deleted.',
						control: {
							disabled: archivalOff,
							type: 'slider', key: 'archival.retentionDays', min: 7, max: 365, step: 7,
							displayFormat: (v) => `${v} days`
						}
					},
					{
						name: 'Maximum snapshots',
						desc: 'The oldest snapshots are deleted beyond this number.',
						control: { type: 'slider', key: 'archival.maxSnapshots', min: 10, max: 500, step: 10, disabled: archivalOff }
					},
					{
						name: 'Create snapshot now',
						desc: 'Take a snapshot of the current heat data.',
						render: (setting) => {
							setting.addButton(button => button
								.setButtonText('Create snapshot')
								.setCta()
								.onClick(async () => {
									if (archivalOff()) {
										new Notice('Ember: turn on snapshots first.');
										return;
									}
									button.setButtonText('Creating...').setDisabled(true);
									try {
										await this.plugin.getArchivalManager().createSnapshot();
										new Notice('Ember: snapshot created.');
										this.update(); // refresh the statistics row
									} catch (error) {
										new Notice(`Ember: failed to create snapshot: ${error instanceof Error ? error.message : String(error)}`);
									} finally {
										button.setButtonText('Create snapshot').setDisabled(false);
									}
								}));
						}
					},
					{
						name: 'Snapshot statistics',
						searchable: false,
						visible: () => !archivalOff(),
						render: (setting) => {
							const stats = this.plugin.getArchivalManager().getStatistics();
							setting.setDesc('');
							const grid = setting.descEl.createDiv({ cls: 'ember-stats-grid' });
							this.createStatItem(grid, 'Total snapshots', stats.count.toString());
							this.createStatItem(grid, 'Oldest snapshot', stats.oldestDate ?? 'Never');
							this.createStatItem(grid, 'Newest snapshot', stats.latestDate ?? 'Never');
							this.createStatItem(grid, 'Storage size', this.formatBytes(stats.totalSize));
						}
					}
				]
			}
		];
	}

	private exportImportDefinitions(): SettingDefinitionItem[] {
		return [
			{
				type: 'group',
				heading: 'Export & import',
				items: [
					{
						name: 'Export to JSON',
						desc: 'Download all heat data as a JSON file, with metadata. Use it as a backup or to move to another vault.',
						aliases: ['backup', 'download'],
						render: (setting) => {
							setting.addButton(button => button
								.setButtonText('Export JSON')
								.setIcon('download')
								.onClick(() => this.plugin.getExportImportManager().exportJSONToFile()));
						}
					},
					{
						name: 'Export to CSV',
						desc: 'Download heat data as a CSV file for spreadsheets.',
						aliases: ['spreadsheet', 'download'],
						render: (setting) => {
							setting.addButton(button => button
								.setButtonText('Export CSV')
								.setIcon('table')
								.onClick(() => this.plugin.getExportImportManager().exportCSVToFile()));
						}
					},
					{
						name: 'Import strategy',
						desc: 'How an import treats heat data you already have.',
						render: (setting) => {
							setting.addDropdown(dropdown => dropdown
								.addOptions({
									merge: 'Merge (keep higher heat, add new)',
									replace: 'Replace (clear all, import fresh)',
									skip: 'Skip (only add new files)'
								})
								.setValue(this.importStrategy)
								.onChange((value) => { this.importStrategy = value as ImportStrategy; }));
						}
					},
					{
						name: 'Back up before import',
						desc: 'Save a backup of current heat data before importing (recommended).',
						render: (setting) => {
							setting.addToggle(toggle => toggle
								.setValue(this.backupBeforeImport)
								.onChange((value) => { this.backupBeforeImport = value; }));
						}
					},
					{
						name: 'Import from JSON',
						desc: 'Choose a JSON file exported from Ember.',
						aliases: ['restore', 'upload'],
						render: (setting) => {
							setting.addButton(button => button
								.setButtonText('Import JSON')
								.setIcon('upload')
								.onClick(() => this.pickAndImport()));
						}
					}
				]
			}
		];
	}

	private advancedDefinitions(): SettingDefinitionItem {
		return {
			type: 'group',
			heading: 'Advanced',
			items: [
				{
					name: 'Debug logging',
					desc: 'Log details to the developer console.',
					control: { type: 'toggle', key: 'debugLogging' }
				},
				{
					name: 'Save delay',
					desc: 'How long to wait after activity before saving heat data.',
					aliases: ['debounce'],
					control: {
						type: 'slider', key: 'updateDebounce', min: 1000, max: 10000, step: 1000,
						displayFormat: (v) => `${v / 1000} s`
					}
				},
				{
					name: 'Reset to defaults',
					desc: 'Reset every setting to its default. Heat data and exclusion rules are kept.',
					render: (setting) => {
						setting.addButton(button => button
							.setButtonText('Reset')
							.setDestructive()
							.onClick(() => {
								new ConfirmModal(
									this.app,
									'Reset Ember settings?',
									'Every setting goes back to its default. Your heat data and exclusion rules are kept.',
									'Reset',
									() => { void this.resetToDefaults(); }
								).open();
							}));
					}
				}
			]
		};
	}

	// ===== Actions =====

	private addExclusion(type: ExclusionType): void {
		new ExclusionModal(this.app, type, (pattern) => {
			const exists = this.plugin.settings.exclusionRules
				.some(r => r.type === type && r.pattern === pattern);
			if (exists) {
				new Notice(`Ember: "${pattern}" is already a ${type} exclusion.`);
				return;
			}
			this.plugin.settings.exclusionRules.push({ type, pattern, enabled: true });
			void this.plugin.saveSettings().then(() => this.update());
		}).open();
	}

	private pickAndImport(): void {
		const input = createEl('input', { type: 'file', attr: { accept: '.json,application/json' } });
		input.addEventListener('change', () => {
			const file = input.files?.[0];
			if (!file) return;
			void file.text().then(async (jsonString) => {
				const result = await this.plugin.getExportImportManager().importFromJSON(
					jsonString,
					this.importStrategy,
					this.backupBeforeImport
				);
				new Notice(`Ember: ${result.message}`);
				if (result.success) this.update();
			});
		});
		input.click();
	}

	private async resetToDefaults(): Promise<void> {
		const keepRules = this.plugin.settings.exclusionRules;
		const defaults = JSON.parse(JSON.stringify(DEFAULT_SETTINGS)) as typeof DEFAULT_SETTINGS;
		// Mutate in place: managers and views hold a reference to this object
		Object.assign(this.plugin.settings, defaults, { exclusionRules: keepRules });
		this.saveSoon.cancel();
		await this.plugin.saveSettings();
		this.update();
		new Notice('Ember: settings reset to defaults.');
	}

	// ===== Helpers =====

	private getWeightSumText(): string {
		const sum = Object.values(this.plugin.settings.metricWeights).reduce((a, b) => a + b, 0);
		return sum === 100
			? `Total: ${sum}% ✓`
			: `Total: ${sum}%. The weights should add up to 100.`;
	}

	private createStatItem(container: HTMLElement, label: string, value: string): void {
		const item = container.createDiv({ cls: 'ember-stat-item' });
		item.createSpan({ text: label, cls: 'ember-stat-label' });
		item.createSpan({ text: value, cls: 'ember-stat-value' });
	}

	private formatBytes(bytes: number): string {
		if (bytes <= 0) return '0 bytes';
		const k = 1024;
		const sizes = ['bytes', 'KB', 'MB', 'GB'];
		const i = Math.min(sizes.length - 1, Math.floor(Math.log(bytes) / Math.log(k)));
		return `${Math.round(bytes / Math.pow(k, i) * 100) / 100} ${sizes[i]}`;
	}
}

/**
 * Simple confirmation dialog for destructive actions
 */
class ConfirmModal extends Modal {
	constructor(
		app: App,
		private readonly heading: string,
		private readonly message: string,
		private readonly confirmText: string,
		private readonly onConfirm: () => void
	) {
		super(app);
	}

	onOpen(): void {
		this.setTitle(this.heading);
		this.contentEl.createEl('p', { text: this.message });
		new Setting(this.contentEl)
			.addButton(button => button
				.setButtonText('Cancel')
				.onClick(() => this.close()))
			.addButton(button => button
				.setButtonText(this.confirmText)
				.setDestructive()
				.setCta()
				.onClick(() => {
					this.close();
					this.onConfirm();
				}));
	}

	onClose(): void {
		this.contentEl.empty();
	}
}

/**
 * Modal for adding new exclusion rules
 */
class ExclusionModal extends Modal {
	private type: ExclusionType;
	private onSubmit: (pattern: string) => void;

	constructor(app: App, type: ExclusionType, onSubmit: (pattern: string) => void) {
		super(app);
		this.type = type;
		this.onSubmit = onSubmit;
	}

	onOpen(): void {
		const { contentEl } = this;
		contentEl.empty();
		this.setTitle(`Add ${this.type} exclusion`);

		let inputEl: HTMLInputElement;

		const handleSubmit = () => {
			let pattern = inputEl.value.trim();
			if (this.type === 'tag') pattern = pattern.replace(/^#/, '');
			if (!pattern) {
				new Notice('Enter a pattern');
				return;
			}
			this.onSubmit(pattern);
			this.close();
		};

		// Path picker (only for path type)
		if (this.type === 'path') {
			const paths = this.getExistingPaths();

			new Setting(contentEl)
				.setName('Select from existing paths')
				.setDesc('Choose a folder or note from your vault.')
				.addDropdown(dropdown => {
					dropdown.addOption('', 'Select a path');
					// Folder values end in '/' so folder names containing a dot still match as folders
					paths.folders.forEach(folder => dropdown.addOption(`${folder}/`, `📁 ${folder}`));
					// Files are capped to keep the dropdown usable in large vaults
					paths.files.slice(0, 50).forEach(file => dropdown.addOption(file, `📄 ${file}`));
					dropdown.onChange((value) => {
						if (value) inputEl.value = value;
					});
				});
		}

		new Setting(contentEl)
			.setName('Pattern')
			.setDesc(this.getDescription())
			.addText(text => {
				inputEl = text.inputEl;
				text.setPlaceholder(this.getPlaceholder());
				inputEl.addEventListener('keydown', (e: KeyboardEvent) => {
					if (e.key === 'Enter') {
						e.preventDefault();
						handleSubmit();
					}
				});
				window.setTimeout(() => inputEl.focus(), 50);
			});

		new Setting(contentEl)
			.addButton(button => button
				.setButtonText('Cancel')
				.onClick(() => this.close()))
			.addButton(button => button
				.setButtonText('Add')
				.setCta()
				.onClick(handleSubmit));
	}

	private getExistingPaths(): { files: string[]; folders: string[] } {
		const files = this.app.vault.getMarkdownFiles().map(f => f.path).sort();
		const folders = this.app.vault.getAllLoadedFiles()
			.filter((f): f is TFolder => f instanceof TFolder && !f.isRoot())
			.map(f => f.path)
			.sort();
		return { files, folders };
	}

	onClose(): void {
		this.contentEl.empty();
	}

	private getDescription(): string {
		switch (this.type) {
			case 'path':
				return 'A file path or folder path, e.g. "folder/note.md" or "folder/".';
			case 'glob':
				return 'A glob pattern, e.g. "*.md", "drafts/**" or "**/*.tmp".';
			case 'tag':
				return 'A tag name, with or without #.';
		}
	}

	private getPlaceholder(): string {
		switch (this.type) {
			case 'path':
				return 'folder/subfolder/';
			case 'glob':
				return '**/*.tmp';
			case 'tag':
				return 'draft';
		}
	}
}
