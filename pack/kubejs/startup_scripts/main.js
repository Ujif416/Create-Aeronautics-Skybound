// Arcanum & Machina — Startup Script (MC 1.21.1 / NeoForge)
console.info('[Arcanum & Machina] Инициализация сборки раздельного развития Магов и Техников...');

// Отключаем translateGeneric в AutoTranslation до его инициализации (фикс краша StringSplitter в креативе)
try {
  if (typeof Platform !== 'undefined' && Platform.isLoaded('autotranslation') && typeof JsonIO !== 'undefined') {
    var atFile = 'AutoTranslation/settings.json';
    var existing = JsonIO.readJson(atFile);
    if (existing && existing.isJsonObject()) {
      var obj = existing.getAsJsonObject();
      var tg = obj.get('translateGeneric');
      if (!tg || tg.getAsBoolean()) {
        obj.addProperty('translateGeneric', false);
        JsonIO.write(atFile, obj);
        console.info('[Arcanum & Machina] AutoTranslation/settings.json: translateGeneric -> false');
      }
    } else {
      JsonIO.write(atFile, {
        enabled: true,
        translateQuests: true,
        translateBooks: true,
        translateGeneric: false,
        showOriginal: false,
        pauseWhileEditingQuests: true,
        bulkLanguageFiles: false,
        pretranslateLanguageFiles: true,
        sharedPacks: true,
        sharedPackUrl: 'https://autotranslation-packs.ergyusuf34.workers.dev',
        provider: 'auto',
        keylessFallback: true,
        endpoint: 'https://api.openai.com/v1',
        model: 'gpt-4o-mini',
        requestsPerMinute: 60,
        timeoutSeconds: 45,
        maxRetries: 2,
        queueSize: 512,
        workerThreads: 4,
        cacheMaxEntries: 50000,
        temperature: 0.2,
        targetLanguageHint: '[çğıöşüÇĞİÖŞÜ]',
        wordBlacklist: [],
        debug: false
      });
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
