import {App, PluginSettingTab, Setting} from "obsidian";
import FolderCopyPlugin from "./main";

export interface FolderCopySettings {
	mySetting: string;
}

export const DEFAULT_SETTINGS: FolderCopySettings = {
	mySetting: 'default'
}

export class FolderCopySettingTab extends PluginSettingTab {
	plugin: FolderCopyPlugin;

	constructor(app: App, plugin: FolderCopyPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const {containerEl} = this;

		containerEl.empty();

		new Setting(containerEl)
			.setName('Settings #1')
			.setDesc('It\'s a secret')
			.addText(text => text
				.setPlaceholder('Enter your secret')
				.setValue(this.plugin.settings.mySetting)
				.onChange(async (value) => {
					this.plugin.settings.mySetting = value;
					await this.plugin.saveSettings();
				}));
	}
}
