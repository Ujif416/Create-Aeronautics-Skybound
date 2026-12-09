// Arcanum & Machina — Startup Script (MC 1.21.1 / NeoForge)
console.info('[Arcanum & Machina] Инициализация сборки раздельного развития Магов и Техников...');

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
