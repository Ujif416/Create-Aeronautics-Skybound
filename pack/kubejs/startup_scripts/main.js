// Arcanum & Machina — Startup Script (MC 1.21.1 / NeoForge)
console.info('[Arcanum & Machina] Инициализация сборки раздельного развития Магов и Техников...');

// Отключаем translateGeneric в AutoTranslation до его инициализации (фикс краша StringSplitter в креативе)
try {
  if (typeof Platform !== 'undefined' && Platform.isLoaded('autotranslation')) {
    var JPaths = Java.loadClass('java.nio.file.Paths');
    var JFiles = Java.loadClass('java.nio.file.Files');
    var JCharsets = Java.loadClass('java.nio.charset.StandardCharsets');
    var atPath = JPaths.get('AutoTranslation', 'settings.json');
    if (JFiles.exists(atPath)) {
      var raw = '' + JFiles.readString(atPath, JCharsets.UTF_8);
      if (/"translateGeneric"\s*:\s*true/.test(raw)) {
        var patched = raw.replace(/"translateGeneric"\s*:\s*true/g, '"translateGeneric": false');
        JFiles.writeString(atPath, patched, JCharsets.UTF_8);
        console.info('[Arcanum & Machina] AutoTranslation/settings.json: translateGeneric -> false');
      }
    } else {
      JFiles.createDirectories(atPath.getParent());
      var defaultCfg =
        '{\n' +
        '  "enabled": true,\n' +
        '  "translateQuests": true,\n' +
        '  "translateBooks": true,\n' +
        '  "translateGeneric": false,\n' +
        '  "showOriginal": false,\n' +
        '  "pauseWhileEditingQuests": true,\n' +
        '  "bulkLanguageFiles": false,\n' +
        '  "pretranslateLanguageFiles": true,\n' +
        '  "sharedPacks": true,\n' +
        '  "sharedPackUrl": "https://autotranslation-packs.ergyusuf34.workers.dev",\n' +
        '  "provider": "auto",\n' +
        '  "keylessFallback": true,\n' +
        '  "endpoint": "https://api.openai.com/v1",\n' +
        '  "model": "gpt-4o-mini",\n' +
        '  "requestsPerMinute": 60,\n' +
        '  "timeoutSeconds": 45,\n' +
        '  "maxRetries": 2,\n' +
        '  "queueSize": 512,\n' +
        '  "workerThreads": 4,\n' +
        '  "cacheMaxEntries": 50000,\n' +
        '  "temperature": 0.2,\n' +
        '  "targetLanguageHint": "[çğıöşüÇĞİÖŞÜ]",\n' +
        '  "wordBlacklist": [],\n' +
        '  "debug": false\n' +
        '}\n';
      JFiles.writeString(atPath, defaultCfg, JCharsets.UTF_8);
      console.info('[Arcanum & Machina] Created AutoTranslation/settings.json with translateGeneric=false');
    }
  }
} catch (e) {
  console.warn('[Arcanum & Machina] AutoTranslation settings patch skipped: ' + e);
}

StartupEvents.registry('item', function(event) {
  event.create('arcanum:convergence_seal')
    .displayName('Печать Равновесия')
    .rarity('epic')
    .glow(true)
    .maxStackSize(16);
});

StartupEvents.registry('mob_effect', function(event) {
  event.create('arcanum:unbound_path')
    .displayName('Вне Фракций')
    .beneficial()
    .color('#C084FC');
});
