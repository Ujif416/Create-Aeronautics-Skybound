// Arcanum & Machina — Client Script (MC 1.21.1 / NeoForge)
console.info('[Arcanum & Machina] Клиентские скрипты загружены.');

ClientEvents.lang('ru_ru', function(event) {
  event.add('item.arcanum.convergence_seal', 'Печать Равновесия');
  event.add('effect.arcanum.unbound_path', 'Вне Фракций');
});

ClientEvents.lang('en_us', function(event) {
  event.add('item.arcanum.convergence_seal', 'Seal of Convergence');
  event.add('effect.arcanum.unbound_path', 'Unbound Path');
});
