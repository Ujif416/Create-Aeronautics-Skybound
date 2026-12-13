// ============================================================================
// Arcanum & Machina — Раздельное развитие Магов и Техников, Магические Дирижабли и 5 Островов
// Minecraft 1.21.1 (NeoForge) · KubeJS 2101.7.2 + Arcanum UI Mod (Rhino-safe var syntax)
// ============================================================================

var MCBlockPos = Java.loadClass('net.minecraft.core.BlockPos');
var MCHeightmapTypes = Java.loadClass('net.minecraft.world.level.levelgen.Heightmap$Types');
var MCBlocks = Java.loadClass('net.minecraft.world.level.block.Blocks');
var MCBuiltInRegistries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
var MCDataComponents = null;
try {
  MCDataComponents = Java.loadClass('net.minecraft.core.component.DataComponents');
} catch (e) {
  MCDataComponents = null;
}

var ArcanumUiMod = null;
try {
  ArcanumUiMod = Java.loadClass('com.arcanum.ui.ArcanumUiMod');
} catch (e) {
  ArcanumUiMod = null;
}

var CuriosApi = null;
try {
  CuriosApi = Java.loadClass('top.theillusivec4.curios.api.CuriosApi');
} catch (e) {
  CuriosApi = null;
}

var MCEquipmentSlot = Java.loadClass('net.minecraft.world.entity.EquipmentSlot');
var MCMobEffects = Java.loadClass('net.minecraft.world.effect.MobEffects');
var MCMobEffectInstance = Java.loadClass('net.minecraft.world.effect.MobEffectInstance');

// ---------- 1. РАЗДЕЛЕНИЕ МОДОВ ПО ФРАКЦИЯМ ----------

var MAGE_MODS = {
  ars_nouveau: true,
  ars_elemental: true,
  ars_zero: true,
  sauce: true,
  nuggets: true,
  irons_spellbooks: true,
  irons_lib: true,
  tickinghours: true,
  hexcasting: true,
  hexal: true,
  moreiotas: true,
  paucal: true,
  naturesaura: true,
  occultism: true,
  modonomicon: true,
  thaumaturge: true,
  cognition: true,
  gateways: true,
  elementalmaces: true,
  epicpowerbracelets: true,
  rpg_potions: true,
  potion_blending: true,
  relics: true,
  reliquified_ars_nouveau: true,
  apothic_enchanting: true
};

var TECH_MODS = {
  create: true,
  aeronautics: true,
  aeronautics_bundled: true,
  simulated: true,
  offroad: true,
  aeroworks: true,
  aerocali: true,
  aeroclaims: true,
  aeronautics_dyeable_components: true,
  aeronautics_utility_objects: true,
  create_aeronautics_automated_logistics: true,
  create_aeronautics_throwable_rope_connector: true,
  create_aeronautics_toolgun: true,
  create_aeronautics_transmission_linkage: true,
  createaddition: true,
  createbigcannons: true,
  createdieselgenerators: true,
  create_diesel_skyislands: true,
  create_dragons_plus: true,
  create_enchantment_industry: true,
  createoreexcavation: true,
  createpropulsion: true,
  create_hypertube: true,
  create_power_loader: true,
  create_submarine: true,
  create_abyss: true,
  create_high_seas: true,
  create_radar: true,
  create_riftborne: true,
  creatingspace: true,
  cyberspace: true,
  escalated: true,
  interiors: true,
  sliceanddice: true,
  trading_floor: true,
  powergrid: true,
  tfmg: true,
  createthrusters: true,
  createthrusters_bundled: true,
  gadgetsngizmos: true,
  portable_engine_liquid_fuel: true,
  towed: true,
  climbable_ropes: true,
  shellbound_for_airship: true,
  modern_industrialization: true,
  moderndynamics: true,
  pneumaticcraft: true,
  protection_pixel: true,
  powah: true,
  fluxnetworks: true,
  charginggadgets: true,
  wirelesschargers: true,
  quarryplus: true,
  securitycraft: true
};

// Природные руды/камни/слитки/пластины/полуфабрикаты (AlmostUnified) и все заполняемые блоки (Copycat / Covers) — нейтральные для всех игроков
var NEUTRAL_WORLDGEN_PATTERNS = [
  /^create:powdered_obsidian$/,
  /^[a-z0-9_]+:.*copycat.*$/,
  /^aeronauticscovers:[a-z0-9_]+$/,
  /^create:(limestone|asurine|crimsite|ochrum|veridium|scoria|scorchia|cut_|polished_cut_|layered_|small_.*_brick|sturdy_sheet|unprocessed_obsidian_sheet)/,
  /^(create|createaddition|modern_industrialization|tfmg|creatingspace|occultism|powah|createpropulsion):(deepslate_)?[a-z0-9_]+_ore(_deepslate|_poor|_dense)?$/,
  /^thaumaturge:(deepslate_)?ore_(amber|cinnabar|quartz)$/,
  /^tickinghours:(cherry_petal|golden_thread|dreamdust)$/,
  /^pneumaticcraft:(copper_nugget|wheat_flour|sourdough|oil_bucket|vegetable_oil_bucket)$/,
  /^powah:(uraninite_raw|uraninite)$/,
  /^create_riftborne:(diurnal|nocturnal|dimming|gloaming|corrupted_diurnal)_end_stone(_bricks|_brick_slab|_brick_stairs|_brick_wall|_spikes|_noctite_ore)?$/,
  /^create_riftborne:chiseled_(diurnal|nocturnal)_end_stone_bricks$/,
  /^create_riftborne:(raw_noctite|noctite_ingot|noctite_nugget|corrupted_cluster|corrupted_shard)$/,
  /^(create|createaddition|modern_industrialization|tfmg|creatingspace|occultism|powah|createpropulsion):(raw|crushed_raw)_[a-z0-9_]+$/,
  /^(create|createaddition|modern_industrialization|tfmg|creatingspace|occultism|createpropulsion):(?!.*pressure_plate)[a-z0-9_]+_(ingot|nugget|dust|tiny_dust|sheet|plate|curved_plate|rod|wire|ring)$/,
  /^(create|createaddition|modern_industrialization|tfmg|creatingspace|occultism|powah|createpropulsion):(raw_)?(zinc|brass|tin|silver|lead|nickel|aluminum|bauxite|uranium|uraninite|cobalt|platinum|tungsten|titanium|iridium|antimony|bronze|steel|electrum|invar|cupronickel|constantan|mithril|salt|sulfur|lignite_coal)_(block|storage_block)$/
];

// Ядро кораблестроения для Магических и Инженерных дирижаблей:
// Магам доступны сборка корабля, левитит, оболочки, поворотные мачты парусов, рулевые адаптеры,
// эфирно-ветряные и тепловые генераторы вращения (без заводских станков, дизеля, паровых котлов и пушек Техников).
var SHARED_AIRSHIP_PATTERNS = [
  /^simulated:(physics_assembler|honey_glue|merging_glue|steering_wheel|throttle_lever|navigation_table|contraption_diagram|rope_connector|rope_coupling|rope_winch|docking_connector|paired_docking_connector|altitude_sensor|velocity_sensor|gimbal_sensor|linked_typewriter|directional_linked_receiver|modulating_linked_receiver|swivel_bearing|swivel_bearing_link_block|directional_gearshift|analog_transmission|torsion_spring|redstone_accumulator|redstone_inductor|redstone_magnet|optical_sensor|laser_pointer|laser_sensor)$/,
  /^simulated:[a-z_]+_(handle|nameplate|symmetric_sail|portable_engine)$/,
  /^aeronautics:(levitite|pearlescent_levitite|end_stone_powder|adjustable_burner|steam_vent|propeller_bearing|gyroscopic_propeller_bearing|wooden_propeller|andesite_propeller|smart_propeller|aviators_goggles)$/,
  /^aeronautics:(white|orange|magenta|light_blue|yellow|lime|pink|gray|light_gray|cyan|purple|blue|brown|green|red|black)_envelope(_encased_shaft)?$/,
  /^createpropulsion:(solid_fuel_thruster|redstone_transmission|redstone_converter|reaction_wheel|tilt_adapter|advanced_tilt_adapter|wing|tempered_wing|assembler_stick|assembly_gauge|auto_glue)$/,
  /^aeroworks:gyroscope$/,
  // Сиденья и кресла — общие для обеих фракций (посадка на кораблях и базах)
  /^create:[a-z_]+_seat$/,
  /^interiors:[a-z_]+_(chair|floor_chair)$/,
  // Кинетика, ремни, управление скоростью, радиопульт пилота, приборы и обшивка корпуса кораблей
  /^create:(super_glue|belt_connector|belt|windmill_bearing|mechanical_bearing|clockwork_bearing|white_sail|sail_frame|hand_crank|copper_valve_handle|[a-z_]+_valve_handle|shaft|cogwheel|large_cogwheel|gearbox|vertical_gearbox|clutch|gearshift|sequenced_gearshift|encased_chain_drive|adjustable_chain_gearshift|rotation_speed_controller|analog_lever|redstone_link|linked_controller|lectern_controller|powered_latch|powered_toggle_latch|pulse_repeater|pulse_extender|pulse_timer|nixie_tube|[a-z_]+_nixie_tube|speedometer|stressometer|linear_chassis|secondary_linear_chassis|radial_chassis|sticker)$/,
  /^create:(andesite|brass|copper)_(casing|scaffolding|ladder|bars|door)$/,
  /^create:(andesite|brass)_encased_(shaft|cogwheel|large_cogwheel)$/,
  /^create:(metal_girder|industrial_iron_block|framed_glass|framed_glass_pane|horizontal_framed_glass|vertical_framed_glass|[a-z_]+_window|[a-z_]+_window_pane)$/
];

var VALID_FACTION_ISLANDS = {
  mage1: true,
  mage2: true,
  tech1: true,
  tech2: true
};

function isSharedAirshipItem(itemId) {
  for (var i = 0; i < SHARED_AIRSHIP_PATTERNS.length; i++) {
    if (SHARED_AIRSHIP_PATTERNS[i].test(itemId)) return true;
  }
  return false;
}

function isNeutralWorldgenItem(itemId) {
  for (var i = 0; i < NEUTRAL_WORLDGEN_PATTERNS.length; i++) {
    if (NEUTRAL_WORLDGEN_PATTERNS[i].test(itemId)) return true;
  }
  return isSharedAirshipItem(itemId);
}

function getItemIdFaction(rawId) {
  var itemId = '' + rawId;
  if (!itemId || itemId === 'minecraft:air') return null;
  var colon = itemId.indexOf(':');
  if (colon <= 0) return null;
  var ns = itemId.substring(0, colon);
  if (!MAGE_MODS[ns] && !TECH_MODS[ns]) return null;
  if (isNeutralWorldgenItem(itemId)) return null;
  if (MAGE_MODS[ns]) return 'mage';
  if (TECH_MODS[ns]) return 'tech';
  return null;
}

function detectBookComponentFaction(stack) {
  var compStr = '';
  try {
    compStr = ('' + stack.getComponents()).toLowerCase();
  } catch (e) {
    compStr = '';
  }
  if (!compStr) {
    try { compStr = ('' + stack.toString()).toLowerCase(); } catch (e2) { compStr = ''; }
  }
  if (!compStr) return null;
  for (var mNs in MAGE_MODS) {
    if (MAGE_MODS[mNs] && compStr.indexOf(mNs + ':') !== -1) return 'mage';
  }
  for (var tNs in TECH_MODS) {
    if (TECH_MODS[tNs] && compStr.indexOf(tNs + ':') !== -1) return 'tech';
  }
  return null;
}

function getStackFaction(stack) {
  if (!stack || stack.isEmpty()) return null;
  var id = '' + stack.id;
  if (id === 'patchouli:guide_book' || id === 'modonomicon:modonomicon') {
    return detectBookComponentFaction(stack);
  }
  return getItemIdFaction(id);
}

function isAutoGuidebook(stack) {
  if (!stack || stack.isEmpty()) return false;
  var id = '' + stack.id;
  return (
    id === 'modern_industrialization:guidebook' ||
    id === 'ars_nouveau:worn_notebook' ||
    id === 'patchouli:guide_book' ||
    id === 'modonomicon:modonomicon' ||
    id === 'hexcasting:book'
  );
}

function getPlayerFaction(player) {
  if (!player) return 'none';
  if (player.stages.has('faction_mage')) return 'mage';
  if (player.stages.has('faction_tech')) return 'tech';
  return 'none';
}

function isSelectorStar(stack) {
  if (!stack || stack.isEmpty()) return false;
  if (('' + stack.id) !== 'minecraft:nether_star') return false;
  try {
    if (MCDataComponents && (stack.has(MCDataComponents.CUSTOM_NAME) || stack.has(MCDataComponents.LORE))) {
      return true;
    }
  } catch (e) {}
  try {
    var hover = '' + stack.getHoverName().getString();
    return hover.indexOf('Выбор') !== -1 || hover.indexOf('Пути') !== -1 || hover.indexOf('✦') !== -1;
  } catch (e2) {
    return false;
  }
}

function makeSelectorStar() {
  var star = Item.of('minecraft:nether_star', 1);
  star = star.withCustomName(Text.of('§b§l✦ Выбор Пути и Острова ⚙').italic(false));
  star = star.withLore([
    Text.of('§7Нажмите §eПКМ§7 (или клавишу §eH§7), чтобы открыть').italic(false),
    Text.of('§7полноэкранное меню выбора Мага или Техника и Острова.').italic(false)
  ]);
  return star;
}

function giveSelectorStarIfMissing(player) {
  if (!player || getPlayerFaction(player) !== 'none') return;
  var inv = player.getInventory();
  var size = inv.getContainerSize();
  for (var i = 0; i < size; i++) {
    if (isSelectorStar(inv.getItem(i))) return;
  }
  var slot8 = inv.getItem(8);
  if (!slot8 || slot8.isEmpty()) {
    inv.setItem(8, makeSelectorStar());
  } else {
    player.give(makeSelectorStar());
  }
  try { player.inventoryMenu.broadcastFullState(); } catch (e) {}
}

function removeSelectorStars(player) {
  if (!player) return;
  var removed = false;
  var inv = player.getInventory();
  var size = inv.getContainerSize();
  for (var i = 0; i < size; i++) {
    var st = inv.getItem(i);
    if (isSelectorStar(st)) {
      st.setCount(0);
      try { inv.removeItemNoUpdate(i); } catch (e) {}
      removed = true;
    }
  }
  if (player.containerMenu) {
    var carried = player.containerMenu.getCarried();
    if (isSelectorStar(carried)) {
      carried.setCount(0);
      removed = true;
    }
  }
  try {
    player.server.runCommandSilent('clear ' + player.username + ' minecraft:nether_star[minecraft:custom_name]');
    player.server.runCommandSilent('clear ' + player.username + ' minecraft:nether_star[minecraft:lore]');
  } catch (e2) {}
  if (removed) {
    try { player.inventoryMenu.broadcastFullState(); } catch (e3) {}
  }
}

var MCResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation');
var UNBOUND_PATH_DURATION_TICKS = 12000; // 10 минут снятия ограничений фракций

function getUnboundPathEffectHolder() {
  try {
    var opt = MCBuiltInRegistries.MOB_EFFECT.getHolder(MCResourceLocation.parse('arcanum:unbound_path'));
    if (opt && opt.isPresent()) return opt.get();
  } catch (e) {}
  return null;
}

function hasUnboundPathEffect(player) {
  if (!player) return false;
  var holder = getUnboundPathEffectHolder();
  if (!holder) return false;
  try {
    return player.hasEffect(holder);
  } catch (e) {
    return false;
  }
}

function isForbiddenForPlayer(player, stack) {
  if (!player || !stack || stack.isEmpty()) return false;
  if ((player.isCreative() || player.isSpectator()) && !player.stages.has('enforce_in_creative')) return false;
  if (hasUnboundPathEffect(player)) return false;
  var itemFaction = getStackFaction(stack);
  if (!itemFaction) return false;
  var playerFaction = getPlayerFaction(player);
  if (playerFaction === 'none') return true;
  return playerFaction !== itemFaction;
}

// ---------- 2. ТОРГОВО-ТРОФЕЙНЫЙ РЕЖИМ ИНВЕНТАРЯ (СВОБОДНОЕ ХРАНЕНИЕ, ЗАПРЕТ ПРИМЕНЕНИЯ И КРАФТА) ----------

var lastWarnTick = {};

function notifyActionBlocked(player, itemFaction, playerFaction) {
  var uuid = '' + player.uuid;
  var now = Date.now();
  var prev = lastWarnTick[uuid] || 0;
  if (now - prev < 1500) return;
  lastWarnTick[uuid] = now;

  if (playerFaction === 'none') {
    player.setStatusMessage(Text.of('§e⚖ Сначала выберите сторону (клавиша H или ПКМ звездой), чтобы применять фракционные предметы!'));
  } else if (playerFaction === 'mage') {
    player.setStatusMessage(Text.of('§d✦ Механизм Техников: применять и крафтить нельзя §7(можно хранить и продавать Техникам)'));
  } else {
    player.setStatusMessage(Text.of('§6⚙ Артефакт Магов: применять и крафтить нельзя §7(можно хранить и продавать Магам)'));
  }
  player.server.runCommandSilent('playsound minecraft:block.note_block.bass master ' + player.username + ' ~ ~ ~ 0.45 0.75');
}

function sweepPlayerInventory(player) {
  if (!player || !player.isAlive()) return;
  var playerFaction = getPlayerFaction(player);

  // Всегда убираем звезду выбора, если сторона уже выбрана (включая Creative!)
  if (playerFaction !== 'none') {
    removeSelectorStars(player);
  }

  if ((player.isCreative() || player.isSpectator()) && !player.stages.has('enforce_in_creative')) return;

  // Хранение и переноска чужих предметов и трофеев полностью разрешены!
  // Тихо очищаем только авто-выдаваемые стартовые гайд-книги чужой фракции.
  var silentChanged = false;
  var inv = player.getInventory();
  var size = inv.getContainerSize();
  for (var i = 0; i < size; i++) {
    var stack = inv.getItem(i);
    if (!stack || stack.isEmpty() || !isAutoGuidebook(stack)) continue;
    var itemFaction = getStackFaction(stack);
    if (itemFaction && (playerFaction === 'none' || playerFaction !== itemFaction)) {
      stack.setCount(0);
      try { inv.removeItemNoUpdate(i); } catch (e0) {}
      silentChanged = true;
    }
  }

  if (silentChanged) {
    try { player.inventoryMenu.broadcastChanges(); } catch (e) {}
  }
}

function applyTechPassivePerks(player) {
  if (!player || !player.isAlive() || getPlayerFaction(player) !== 'tech') return;

  // Разовая авто-довыдача Кузнечного молота и Полевых бинтов действующим и новым Техникам
  // (Сами эффекты ПНВ очков в HEAD/Curios/Accessories, Спешки I и Экзоброни теперь выдаёт FactionRules.java)
  if (!player.stages.has('tech_arsenal_bonus_v1')) {
    player.stages.add('tech_arsenal_bonus_v1');
    giveStackDirect(player, 'createdieselgenerators:hammer', 1);
    giveStackDirect(player, 'pneumaticcraft:bandage', 8);
    try { player.inventoryMenu.broadcastChanges(); } catch (eb) {}
    player.tell(Text.of('§6⚙ Гильдия Инженеров выдала вам §fКузнечный молот§6 (ковка листов вручную) и §f8 Полевых бинтов§6!'));
  }
}

PlayerEvents.tick(function(event) {
  var player = event.player;
  if (!player || player.level.isClientSide()) return;
  if (player.age % 20 === 0) {
    sweepPlayerInventory(player);
  }
  if (player.age % 40 === 0) {
    applyTechPassivePerks(player);
  }
  if (player.age > 80 && player.age % 900 === 0 && getPlayerFaction(player) === 'none') {
    giveSelectorStarIfMissing(player);
    sendChooseChatPrompt(player);
  }
});

ItemEvents.rightClicked(function(event) {
  var player = event.player;
  if (!player || player.level.isClientSide()) return;
  if (isSelectorStar(event.item)) {
    player.server.runCommandSilent('playsound minecraft:block.amethyst_block.chime master ' + player.username + ' ~ ~ ~ 1.0 1.2');
    openFactionSelectionGUI(player);
    event.cancel();
    return;
  }
  if (event.item && ('' + event.item.id) === 'arcanum:convergence_seal') {
    var holder = getUnboundPathEffectHolder();
    if (holder) {
      player.addEffect(new MCMobEffectInstance(holder, UNBOUND_PATH_DURATION_TICKS, 0, false, true, true));
      if (!player.isCreative()) {
        event.item.shrink(1);
      }
      player.server.runCommandSilent('playsound minecraft:block.beacon.activate master ' + player.username + ' ~ ~ ~ 0.9 1.15');
      player.setStatusMessage(Text.of('§d✦ §6⚙ Эффект «Вне Фракций» активен на §e10 минут§f!'));
      player.tell(Text.of('§d✦ §6⚙ Печать Равновесия активирована! §fОграничения Магов и Техников временно сняты на §e10 минут§f.'));
      event.cancel();
      return;
    }
  }
  if (isForbiddenForPlayer(player, event.item)) {
    notifyActionBlocked(player, getStackFaction(event.item), getPlayerFaction(player));
    event.cancel();
  }
});

BlockEvents.placed(function(event) {
  var player = event.entity;
  if (!player || !player.isPlayer || !player.isPlayer() || event.level.isClientSide()) return;
  var blockId = '' + event.block.id;
  var blockFaction = getItemIdFaction(blockId);
  if (!blockFaction) return;
  if ((player.isCreative() || player.isSpectator()) && !player.stages.has('enforce_in_creative')) return;
  if (hasUnboundPathEffect(player)) return;
  var pFaction = getPlayerFaction(player);
  if (pFaction === 'none' || pFaction !== blockFaction) {
    notifyActionBlocked(player, blockFaction, pFaction);
    event.cancel();
  }
});

// ---------- 3. ТУЛТИПЫ, ТЕГИ И АРКАННЫЕ РЕЦЕПТЫ МАГИЧЕСКИХ ДИРИЖАБЛЕЙ ----------

ServerEvents.tags('item', function(event) {
  var mageList = [];
  var techList = [];
  var sharedShipList = [];
  var iter = MCBuiltInRegistries.ITEM.keySet().iterator();
  while (iter.hasNext()) {
    var id = '' + iter.next();
    if (isSharedAirshipItem(id)) {
      sharedShipList.push(id);
      continue;
    }
    var f = getItemIdFaction(id);
    if (f === 'mage') mageList.push(id);
    else if (f === 'tech') techList.push(id);
  }
  if (mageList.length > 0) event.add('arcanum:mage_only', mageList);
  if (techList.length > 0) event.add('arcanum:tech_only', techList);
  if (sharedShipList.length > 0) event.add('arcanum:shared_airship', sharedShipList);

  // Возвращаем слоты 10 артефактов из Artifacts, которые rarcompat перенёс в charm/bracelet/head
  var restoredBeltArtifacts = [
    'artifacts:cloud_in_a_bottle',
    'artifacts:crystal_heart',
    'artifacts:obsidian_skull',
    'artifacts:antidote_vessel',
    'artifacts:universal_attractor',
    'artifacts:chorus_totem',
    'artifacts:warp_drive'
  ];
  event.add('artifacts:slot/belt', restoredBeltArtifacts);
  event.remove('artifacts:slot/charm', restoredBeltArtifacts);

  var restoredHandsArtifacts = [
    'artifacts:withered_bracelet',
    'artifacts:onion_ring'
  ];
  event.add('artifacts:slot/hands', restoredHandsArtifacts);
  event.remove('curios:bracelet', restoredHandsArtifacts);

  event.add('artifacts:slot/all', 'artifacts:whoopee_cushion');
  event.remove('artifacts:slot/head', 'artifacts:whoopee_cushion');

  console.info('[Arcanum & Machina] Размечено предметов: Маги=' + mageList.length + ', Техники=' + techList.length + ', Общее кораблестроение=' + sharedShipList.length);
});

ServerEvents.tags('block', function(event) {
  var mageBlocks = [];
  var techBlocks = [];
  var sharedBlocks = [];
  var iter = MCBuiltInRegistries.BLOCK.keySet().iterator();
  while (iter.hasNext()) {
    var id = '' + iter.next();
    if (isSharedAirshipItem(id)) {
      sharedBlocks.push(id);
      continue;
    }
    var f = getItemIdFaction(id);
    if (f === 'mage') mageBlocks.push(id);
    else if (f === 'tech') techBlocks.push(id);
  }
  if (mageBlocks.length > 0) event.add('arcanum:mage_only', mageBlocks);
  if (techBlocks.length > 0) event.add('arcanum:tech_only', techBlocks);
  if (sharedBlocks.length > 0) event.add('arcanum:shared_airship', sharedBlocks);
});

ItemEvents.modifyTooltips(function(event) {
  event.add('#arcanum:mage_only', [Text.of('§d✦ Путь Арканы §8— §7Применение и крафт: Маги §8(торговля свободна)')]);
  event.add('#arcanum:tech_only', [Text.of('§6⚙ Путь Механики §8— §7Применение и крафт: Техники §8(торговля свободна)')]);
  event.add('#arcanum:shared_airship', [Text.of('§b⛵ Небесное Кораблестроение §8— §7Доступно Магам и Техникам')]);
  event.add('arcanum:convergence_seal', [
    Text.of('§d✦ §6⚙ Артефакт Сопряжения Путей'),
    Text.of('§7ПКМ: накладывает эффект §e«Вне Фракций» §7на §f10 минут§7.'),
    Text.of('§7Временно снимает все ограничения Магов и Техников.'),
    Text.of('§8Выпадает с боссов мира и измерений.')
  ]);
});

// Рецепты Магических Дирижаблей из компонентов Ars Nouveau (чтобы Маги строили небесные галеоны без механизмов Create)
ServerEvents.recipes(function(event) {
  // 1. Сборщик физики корабля (Сердце Магического Галеона)
  event.shaped(
    Item.of('simulated:physics_assembler', 1),
    ['GAG', 'ESE', 'PPP'],
    {
      G: 'minecraft:gold_ingot',
      A: 'ars_nouveau:air_essence',
      E: 'minecraft:ender_eye',
      S: 'ars_nouveau:source_gem_block',
      P: 'ars_nouveau:archwood_planks'
    }
  ).id('arcanum:arcane_physics_assembler');

  // 2. Левитит — антигравитационный кристалл подъёма для кораблей Магов
  event.shaped(
    Item.of('aeronautics:levitite', 4),
    ['QAQ', 'ASA', 'QMQ'],
    {
      Q: 'minecraft:quartz',
      A: 'minecraft:amethyst_shard',
      S: 'ars_nouveau:air_essence',
      M: 'ars_nouveau:source_gem'
    }
  ).id('arcanum:arcane_levitite');

  // 3. Жемчужный левитит — усиленный кристалл левитации
  event.shaped(
    Item.of('aeronautics:pearlescent_levitite', 4),
    ['LEL', 'ECE', 'LEL'],
    {
      L: 'aeronautics:levitite',
      E: 'minecraft:ender_pearl',
      C: 'ars_nouveau:conjuration_essence'
    }
  ).id('arcanum:arcane_pearlescent_levitite');

  // 4. Эфирные оболочки купола дирижабля из волокна цветомага
  event.shaped(
    Item.of('aeronautics:purple_envelope', 8),
    ['FFF', 'WAW', 'FFF'],
    {
      F: 'ars_nouveau:magebloom_fiber',
      W: 'minecraft:purple_wool',
      A: 'ars_nouveau:air_essence'
    }
  ).id('arcanum:arcane_purple_envelope');

  event.shaped(
    Item.of('aeronautics:magenta_envelope', 8),
    ['FFF', 'WAW', 'FFF'],
    {
      F: 'ars_nouveau:magebloom_fiber',
      W: 'minecraft:magenta_wool',
      A: 'ars_nouveau:air_essence'
    }
  ).id('arcanum:arcane_magenta_envelope');

  // 5. Эфирная жаровня нагрева купола дирижабля
  event.shaped(
    Item.of('aeronautics:adjustable_burner', 1),
    ['GBG', 'FSF', 'DDD'],
    {
      G: 'minecraft:gold_ingot',
      B: 'minecraft:blaze_rod',
      F: 'ars_nouveau:fire_essence',
      S: 'ars_nouveau:source_gem',
      D: 'minecraft:polished_deepslate'
    }
  ).id('arcanum:arcane_adjustable_burner');

  // 6. Реактивный ускоритель solid_fuel_thruster переведён в промышленную монополию Техников:
  // Маги могут покупать готовые ускорители у Техников и устанавливать на свои корабли!

  // 7. Штурвал и рычаг тяги из архдревесины
  event.shaped(
    Item.of('simulated:steering_wheel', 1),
    [' P ', 'PSP', ' G '],
    {
      P: 'ars_nouveau:archwood_planks',
      S: 'ars_nouveau:source_gem',
      G: 'minecraft:gold_ingot'
    }
  ).id('arcanum:arcane_steering_wheel');

  event.shaped(
    Item.of('simulated:throttle_lever', 1),
    [' S ', ' G ', 'PPP'],
    {
      S: 'ars_nouveau:source_gem',
      G: 'minecraft:gold_ingot',
      P: 'ars_nouveau:archwood_planks'
    }
  ).id('arcanum:arcane_throttle_lever');

  // 8. Навигационный стол и скрепляющий клей корпуса
  event.shaped(
    Item.of('simulated:navigation_table', 1),
    ['GCG', 'PSP', 'PPP'],
    {
      G: 'minecraft:gold_ingot',
      C: 'minecraft:compass',
      P: 'ars_nouveau:archwood_planks',
      S: 'ars_nouveau:source_gem'
    }
  ).id('arcanum:arcane_navigation_table');

  event.shaped(
    Item.of('simulated:honey_glue', 1),
    ['FMF', 'MSM', 'FMF'],
    {
      F: 'ars_nouveau:magebloom_fiber',
      M: 'minecraft:honeycomb',
      S: 'ars_nouveau:source_gem'
    }
  ).id('arcanum:arcane_ship_glue');

  // 9. Магические паруса и крылья
  event.shaped(
    Item.of('simulated:white_symmetric_sail', 4),
    ['FPF', 'PAP', 'FPF'],
    {
      F: 'ars_nouveau:magebloom_fiber',
      P: 'ars_nouveau:archwood_planks',
      A: 'ars_nouveau:air_essence'
    }
  ).id('arcanum:arcane_symmetric_sail');

  event.shaped(
    Item.of('createpropulsion:wing', 4),
    ['FFP', 'FSP', 'FFP'],
    {
      F: 'ars_nouveau:magebloom_fiber',
      P: 'ars_nouveau:archwood_planks',
      S: 'ars_nouveau:source_gem'
    }
  ).id('arcanum:arcane_ship_wing');

  // ---------- 10. КОВКА ПЛАСТИН И АЛХИМИЧЕСКОЙ ЛАТУНИ БЕЗ ПРЕССА / МИКСЕРА CREATE ----------
  // (В Thaumaturge уже есть рецепты 3 железных слитка -> 3 iron_sheet и 3 латунных -> 3 brass_sheet;
  // добавляем выплавку самой латуни без миксера + медные/золотые/углеродные пластины)
  event.shapeless(
    Item.of('create:brass_ingot', 4),
    [
      'minecraft:copper_ingot',
      'minecraft:copper_ingot',
      '#c:ingots/zinc',
      '#c:ingots/zinc',
      'ars_nouveau:source_gem'
    ]
  ).id('arcanum:arcane_brass_ingot');

  event.shaped(
    Item.of('create:copper_sheet', 3),
    ['NNN'],
    { N: 'minecraft:copper_ingot' }
  ).id('arcanum:forged_copper_sheet');

  event.shaped(
    Item.of('create:golden_sheet', 3),
    ['NNN'],
    { N: 'minecraft:gold_ingot' }
  ).id('arcanum:forged_golden_sheet');

  event.shaped(
    Item.of('modern_industrialization:carbon_plate', 2),
    ['CCC', 'CSC'],
    {
      C: '#minecraft:coals',
      S: 'ars_nouveau:source_gem'
    }
  ).id('arcanum:arcane_carbon_plate');

  // ---------- 11. ГЕНЕРАТОРЫ ВРАЩЕНИЯ, ПОВОРОТНЫЕ ПАРУСА И ВИНТОВАЯ ТЯГА ДЛЯ СУДОВ МАГОВ ----------
  // Базовый вал и шестерни из архдревесины и кристаллов Истока (без андезитового сплава Техников)
  event.shaped(
    Item.of('create:shaft', 8),
    [' P ', ' S ', ' P '],
    {
      P: 'ars_nouveau:archwood_planks',
      S: 'minecraft:iron_ingot'
    }
  ).id('arcanum:arcane_shaft');

  event.shapeless(
    Item.of('create:cogwheel', 2),
    ['create:shaft', 'ars_nouveau:archwood_planks', 'ars_nouveau:source_gem']
  ).id('arcanum:arcane_cogwheel');

  event.shapeless(
    Item.of('create:large_cogwheel', 2),
    ['create:cogwheel', 'ars_nouveau:archwood_planks', 'ars_nouveau:archwood_planks']
  ).id('arcanum:arcane_large_cogwheel');

  // Суперклей для сборки вращающихся мачт парусов и лопастей ветряка
  event.shaped(
    Item.of('create:super_glue', 1),
    ['FS', 'IF'],
    {
      F: 'ars_nouveau:magebloom_fiber',
      S: 'minecraft:slime_ball',
      I: 'create:iron_sheet'
    }
  ).id('arcanum:arcane_super_glue');

  // Генератор вращения №1: Эфирно-ветряной подшипник + паруса ветряка
  event.shaped(
    Item.of('create:windmill_bearing', 1),
    [' W ', 'DAD', ' S '],
    {
      W: 'ars_nouveau:archwood_planks',
      D: 'minecraft:polished_deepslate',
      A: 'ars_nouveau:air_essence',
      S: 'create:shaft'
    }
  ).id('arcanum:arcane_windmill_bearing');

  event.shaped(
    Item.of('create:white_sail', 8),
    ['FWF', 'PAP', 'FWF'],
    {
      F: 'ars_nouveau:magebloom_fiber',
      W: '#minecraft:wool',
      P: 'minecraft:stick',
      A: 'ars_nouveau:air_essence'
    }
  ).id('arcanum:arcane_white_sail');

  // Генератор вращения №2: Портативный двигатель для судов Магов (заменяет двигатель Стирлинга; красится в любой цвет)
  event.shaped(
    Item.of('simulated:red_portable_engine', 1),
    ['ISI', 'BFB', 'PHP'],
    {
      I: 'create:iron_sheet',
      S: 'ars_nouveau:source_gem',
      B: 'create:brass_sheet',
      F: 'ars_nouveau:fire_essence',
      P: 'minecraft:blast_furnace',
      H: 'create:shaft'
    }
  ).id('arcanum:arcane_portable_engine');

  // Ремни для передачи вращения на кораблях Магов (помимо ванильного рецепта из 6 сушёной ламинарии)
  event.shaped(
    Item.of('create:belt_connector', 2),
    ['FFF', 'LLL'],
    {
      F: 'ars_nouveau:magebloom_fiber',
      L: 'minecraft:leather'
    }
  ).id('arcanum:arcane_belt_connector');

  // Генератор вращения №3: Ручной ворот и штурвальный вентиль для точного доворота мачт
  event.shaped(
    Item.of('create:hand_crank', 1),
    ['PPP', '  G'],
    {
      P: 'ars_nouveau:archwood_planks',
      G: 'minecraft:gold_ingot'
    }
  ).id('arcanum:arcane_hand_crank');

  event.shaped(
    Item.of('create:copper_valve_handle', 1),
    ['CCC', ' S '],
    {
      C: 'create:copper_sheet',
      S: 'create:shaft'
    }
  ).id('arcanum:arcane_valve_handle');

  // Поворотные подшипники и адаптеры наклона для поворотных парусов и рулей
  event.shaped(
    Item.of('create:mechanical_bearing', 1),
    [' P ', 'GSG', ' H '],
    {
      P: 'ars_nouveau:archwood_planks',
      G: 'minecraft:gold_ingot',
      S: 'ars_nouveau:source_gem',
      H: 'create:shaft'
    }
  ).id('arcanum:arcane_mechanical_bearing');

  event.shaped(
    Item.of('simulated:swivel_bearing', 1),
    [' B ', 'GSG', ' M '],
    {
      B: 'create:brass_sheet',
      G: 'minecraft:gold_ingot',
      S: 'ars_nouveau:air_essence',
      M: 'create:mechanical_bearing'
    }
  ).id('arcanum:arcane_swivel_bearing');

  event.shaped(
    Item.of('createpropulsion:tilt_adapter', 1),
    ['BRB', 'GSG', 'PHP'],
    {
      B: 'create:brass_sheet',
      R: 'minecraft:redstone',
      G: 'minecraft:gold_ingot',
      S: 'ars_nouveau:source_gem',
      P: 'ars_nouveau:archwood_planks',
      H: 'create:shaft'
    }
  ).id('arcanum:arcane_tilt_adapter');

  // Корабельная трансмиссия (редуктор, реверс, сцепление, такелажный привод и лебёдка)
  event.shaped(
    Item.of('create:gearbox', 1),
    [' C ', 'CPC', ' C '],
    {
      C: 'create:cogwheel',
      P: 'ars_nouveau:archwood_planks'
    }
  ).id('arcanum:arcane_gearbox');

  event.shapeless(
    Item.of('create:clutch', 1),
    ['ars_nouveau:archwood_planks', 'create:shaft', 'minecraft:redstone']
  ).id('arcanum:arcane_clutch');

  event.shapeless(
    Item.of('create:gearshift', 1),
    ['ars_nouveau:archwood_planks', 'create:cogwheel', 'minecraft:redstone']
  ).id('arcanum:arcane_gearshift');

  event.shaped(
    Item.of('create:sequenced_gearshift', 1),
    [' B ', 'CGC', ' R '],
    {
      B: 'create:brass_sheet',
      C: 'create:cogwheel',
      G: 'ars_nouveau:source_gem',
      R: 'minecraft:comparator'
    }
  ).id('arcanum:arcane_sequenced_gearshift');

  event.shapeless(
    Item.of('simulated:directional_gearshift', 1),
    ['create:gearshift', 'ars_nouveau:source_gem', 'minecraft:repeater']
  ).id('arcanum:arcane_directional_gearshift');

  event.shapeless(
    Item.of('simulated:analog_transmission', 1),
    ['create:gearbox', 'ars_nouveau:source_gem', 'minecraft:comparator']
  ).id('arcanum:arcane_analog_transmission');

  event.shaped(
    Item.of('create:encased_chain_drive', 2),
    [' P ', 'ISI', ' P '],
    {
      P: 'ars_nouveau:archwood_planks',
      I: 'minecraft:iron_nugget',
      S: 'create:shaft'
    }
  ).id('arcanum:arcane_chain_drive');

  event.shaped(
    Item.of('simulated:rope_winch', 1),
    ['PPP', 'FSF', 'GGG'],
    {
      P: 'ars_nouveau:archwood_planks',
      F: 'ars_nouveau:magebloom_fiber',
      S: 'create:shaft',
      G: 'minecraft:gold_ingot'
    }
  ).id('arcanum:arcane_rope_winch');

  // Вращательная воздушная тяга для судов Магов (винтовой подшипник и эфирный ротор)
  event.shaped(
    Item.of('aeronautics:propeller_bearing', 1),
    [' I ', 'LAM', ' H '],
    {
      I: 'create:iron_sheet',
      L: 'aeronautics:levitite',
      A: 'ars_nouveau:air_essence',
      M: 'create:mechanical_bearing',
      H: 'create:shaft'
    }
  ).id('arcanum:arcane_propeller_bearing');

  event.shaped(
    Item.of('aeronautics:gyroscopic_propeller_bearing', 1),
    [' B ', 'GPG', ' S '],
    {
      B: 'create:brass_sheet',
      G: 'minecraft:gold_ingot',
      P: 'aeronautics:propeller_bearing',
      S: 'ars_nouveau:source_gem_block'
    }
  ).id('arcanum:arcane_gyro_propeller_bearing');

  event.shaped(
    Item.of('aeronautics:andesite_propeller', 2),
    [' I ', 'IAI', ' S '],
    {
      I: 'create:iron_sheet',
      A: 'ars_nouveau:air_essence',
      S: 'ars_nouveau:source_gem'
    }
  ).id('arcanum:arcane_propeller');

  // ---------- 12. УПРАВЛЕНИЕ СКОРОСТЬЮ, ПУЛЬТ ПИЛОТА И СТАБИЛИЗАЦИЯ КОРАБЛЯ МАГОВ ----------

  // Аналоговый рычаг плавной тяги (0..15)
  event.shaped(
    Item.of('create:analog_lever', 1),
    [' S ', ' R ', 'PPP'],
    {
      S: 'minecraft:stick',
      R: 'minecraft:redstone',
      P: 'ars_nouveau:archwood_planks'
    }
  ).id('arcanum:arcane_analog_lever');

  // Редстоун-трансмиссия (плавная смена скорости и реверса винта от сигнала рычага/пульта)
  event.shaped(
    Item.of('createpropulsion:redstone_transmission', 1),
    [' B ', 'RGR', ' S '],
    {
      B: 'create:brass_sheet',
      R: 'minecraft:redstone',
      G: 'create:gearbox',
      S: 'ars_nouveau:source_gem'
    }
  ).id('arcanum:arcane_redstone_transmission');

  // Регулируемый цепной привод (вариатор скорости Create без электронных ламп)
  event.shapeless(
    Item.of('create:adjustable_chain_gearshift', 1),
    ['create:encased_chain_drive', 'ars_nouveau:source_gem', 'minecraft:redstone', 'minecraft:quartz']
  ).id('arcanum:arcane_adjustable_chain_gearshift');

  // Регулятор скорости вращения Create — общий крафт для ВСЕХ фракций (Магов и Техников)
  event.shaped(
    Item.of('create:rotation_speed_controller', 1),
    [' B ', 'GCG', 'RSR'],
    {
      B: 'create:brass_sheet',
      G: 'create:golden_sheet',
      C: 'create:large_cogwheel',
      R: 'minecraft:redstone',
      S: 'create:brass_casing'
    }
  ).id('arcanum:shared_rotation_speed_controller');

  // Беспроводной передатчик сигнала и пульт пилота (управление с кресла или кафедры)
  event.shaped(
    Item.of('create:redstone_link', 2),
    [' T ', 'BSB', 'PPP'],
    {
      T: 'minecraft:redstone_torch',
      B: 'create:brass_sheet',
      S: 'ars_nouveau:source_gem',
      P: 'ars_nouveau:archwood_planks'
    }
  ).id('arcanum:arcane_redstone_link');

  event.shaped(
    Item.of('create:linked_controller', 1),
    ['UUU', 'BLB', 'PPP'],
    {
      U: 'minecraft:stone_button',
      B: 'create:brass_sheet',
      L: 'create:redstone_link',
      P: 'ars_nouveau:archwood_planks'
    }
  ).id('arcanum:arcane_linked_controller');

  // Интегратор и индуктор плавного газа для кнопочного управления тягой
  event.shaped(
    Item.of('simulated:redstone_accumulator', 1),
    [' R ', 'BSQ', 'PPP'],
    {
      R: 'minecraft:repeater',
      B: 'create:brass_sheet',
      S: 'ars_nouveau:source_gem',
      Q: 'minecraft:quartz',
      P: 'ars_nouveau:archwood_planks'
    }
  ).id('arcanum:arcane_redstone_accumulator');

  event.shaped(
    Item.of('simulated:redstone_inductor', 1),
    [' C ', 'BSQ', 'PPP'],
    {
      C: 'minecraft:comparator',
      B: 'create:brass_sheet',
      S: 'ars_nouveau:source_gem',
      Q: 'minecraft:quartz',
      P: 'ars_nouveau:archwood_planks'
    }
  ).id('arcanum:arcane_redstone_inductor');

  // Приборы кабины (спидометр оборотов и индикатор тяги)
  event.shaped(
    Item.of('create:speedometer', 1),
    [' M ', 'PCP', ' S '],
    {
      M: 'minecraft:compass',
      P: 'ars_nouveau:archwood_planks',
      C: 'create:cogwheel',
      S: 'ars_nouveau:source_gem'
    }
  ).id('arcanum:arcane_speedometer');

  event.shaped(
    Item.of('create:nixie_tube', 4),
    [' G ', 'GAG', 'BSB'],
    {
      G: 'minecraft:glass',
      A: 'minecraft:amethyst_shard',
      B: 'create:brass_sheet',
      S: 'ars_nouveau:source_gem'
    }
  ).id('arcanum:arcane_nixie_tube');

  // Простейший деревянный пропеллер, винт изменяемого шага, клапан купола, проходной вал и гироскоп
  event.shaped(
    Item.of('aeronautics:wooden_propeller', 2),
    [' P ', 'PSP', ' P '],
    {
      P: 'ars_nouveau:archwood_planks',
      S: 'create:shaft'
    }
  ).id('arcanum:arcane_wooden_propeller');

  event.shaped(
    Item.of('aeronautics:smart_propeller', 1),
    [' B ', 'BPB', ' S '],
    {
      B: 'create:brass_sheet',
      P: 'aeronautics:andesite_propeller',
      S: 'ars_nouveau:source_gem'
    }
  ).id('arcanum:arcane_smart_propeller');

  event.shaped(
    Item.of('aeronautics:steam_vent', 1),
    ['CBC', 'PAP', 'CBC'],
    {
      C: 'create:copper_sheet',
      B: 'minecraft:iron_bars',
      P: 'ars_nouveau:archwood_planks',
      A: 'ars_nouveau:air_essence'
    }
  ).id('arcanum:arcane_steam_vent');

  event.shapeless(
    Item.of('aeronautics:purple_envelope_encased_shaft', 1),
    ['aeronautics:purple_envelope', 'create:shaft']
  ).id('arcanum:arcane_purple_envelope_shaft');

  event.shapeless(
    Item.of('aeronautics:magenta_envelope_encased_shaft', 1),
    ['aeronautics:magenta_envelope', 'create:shaft']
  ).id('arcanum:arcane_magenta_envelope_shaft');

  event.shaped(
    Item.of('aeroworks:gyroscope', 1),
    ['BGB', 'ACA', 'BSB'],
    {
      B: 'create:brass_sheet',
      G: 'minecraft:gold_ingot',
      A: 'ars_nouveau:air_essence',
      C: 'minecraft:compass',
      S: 'ars_nouveau:source_gem'
    }
  ).id('arcanum:arcane_gyroscope');

  // Каркасные шасси для крепления лопастей и парусов
  event.shaped(
    Item.of('create:linear_chassis', 6),
    [' I ', 'PPP', ' I '],
    {
      I: 'minecraft:iron_nugget',
      P: 'ars_nouveau:archwood_planks'
    }
  ).id('arcanum:arcane_linear_chassis');

  event.shaped(
    Item.of('create:radial_chassis', 6),
    [' P ', 'IPI', ' P '],
    {
      I: 'minecraft:iron_nugget',
      P: 'ars_nouveau:archwood_planks'
    }
  ).id('arcanum:arcane_radial_chassis');
});

// ---------- 4. СИСТЕМА 5 ОСТРОВОВ (1 НЕЙТРАЛЬНЫЙ + 2 МАГИ + 2 ТЕХНИКИ) ----------

var ISLAND_KEYS = ['neutral', 'mage1', 'mage2', 'tech1', 'tech2'];

var ISLAND_DEFS = {
  neutral: {
    key: 'neutral',
    faction: 'none',
    shortName: 'Остров Равновесия',
    title: 'Остров Равновесия (Нейтральный Спавн)',
    targetX: 0,
    targetZ: 0,
    baseY: 112,
    radius: 52,
    searchRadius: 320
  },
  mage1: {
    key: 'mage1',
    faction: 'mage',
    shortName: 'Шпиль Эфира (Остров I)',
    title: 'Шпиль Эфира (Остров Магов I — Север)',
    targetX: 0,
    targetZ: -3200,
    baseY: 108,
    radius: 132,
    searchRadius: 2160
  },
  mage2: {
    key: 'mage2',
    faction: 'mage',
    shortName: 'Роща Арканы (Остров II)',
    title: 'Роща Арканы (Остров Магов II — Юг)',
    targetX: 0,
    targetZ: 3200,
    baseY: 108,
    radius: 132,
    searchRadius: 2160
  },
  tech1: {
    key: 'tech1',
    faction: 'tech',
    shortName: 'Цитадель Шестерён (Остров I)',
    title: 'Цитадель Шестерён (Остров Техников I — Восток)',
    targetX: 3200,
    targetZ: 0,
    baseY: 108,
    radius: 132,
    searchRadius: 2160
  },
  tech2: {
    key: 'tech2',
    faction: 'tech',
    shortName: 'Кузня Индустрии (Остров II)',
    title: 'Кузня Индустрии (Остров Техников II — Запад)',
    targetX: -3200,
    targetZ: 0,
    baseY: 108,
    radius: 132,
    searchRadius: 2160
  }
};

function getSolidTopY(level, x, z) {
  level.getChunk(x >> 4, z >> 4);
  var topY = level.getHeight(MCHeightmapTypes.MOTION_BLOCKING_NO_LEAVES, x, z);
  if (topY <= level.getMinBuildHeight() + 4 || topY > 250) return -1;
  var below = level.getBlockState(new MCBlockPos(x, topY - 1, z));
  if (below.isAir() || !below.getFluidState().isEmpty()) return -1;
  if (topY <= 67) return -1;
  return topY;
}

// Быстрая проверка деревьев внутри УЖЕ загруженного чанка (0 лишних генераций чанков при поиске!)
function countTreesInLoadedChunk(level, cx, cz) {
  var baseX = (cx >> 4) << 4;
  var baseZ = (cz >> 4) << 4;
  level.getChunk(cx >> 4, cz >> 4);
  var treeCols = 0;
  var pts = [
    [2, 2], [8, 2], [13, 2],
    [2, 8], [8, 8], [13, 8],
    [2, 13], [8, 13], [13, 13]
  ];
  for (var i = 0; i < pts.length; i++) {
    var sx = baseX + pts[i][0];
    var sz = baseZ + pts[i][1];
    var topWithLeaves = level.getHeight(MCHeightmapTypes.MOTION_BLOCKING, sx, sz);
    var topNoLeaves = level.getHeight(MCHeightmapTypes.MOTION_BLOCKING_NO_LEAVES, sx, sz);
    if (topWithLeaves - topNoLeaves >= 3 && topNoLeaves > 67) {
      treeCols++;
      continue;
    }
    if (topNoLeaves > 67) {
      var topBlockId = '' + level.getBlockState(new MCBlockPos(sx, topNoLeaves - 1, sz)).block.id;
      if (topBlockId.indexOf('_log') !== -1 || topBlockId.indexOf('_wood') !== -1 || topBlockId.indexOf('_stem') !== -1 || topBlockId.indexOf('leaves') !== -1) {
        treeCols++;
      }
    }
  }
  return treeCols;
}

var FOREST_BIOME_KEYWORDS = [
  'forest', 'taiga', 'jungle', 'grove', 'birch', 'cherry',
  'wood', 'archwood', 'bamboo', 'autumn', 'maple', 'orchard', 'redwood', 'pine', 'spruce'
];

function sampleNoiseColumnFast(gen, rnd, level, x, z) {
  var col = gen.getBaseColumn(x, z, level, rnd);
  var topY = -1;
  var bottomY = -1;
  for (var y = 225; y >= -44; y--) {
    var st = col.getBlock(y);
    if (!st.isAir()) {
      if (topY === -1) {
        if (!st.getFluidState().isEmpty() || y <= 68) return null;
        topY = y + 1;
      }
      bottomY = y;
    }
  }
  if (topY < 70) return null;
  return { topY: topY, bottomY: bottomY, thickness: topY - bottomY };
}

function isForestedNoiseBiome(biomeSource, sampler, x, y, z, faction) {
  try {
    var holder = biomeSource.getNoiseBiome(x >> 2, (y + 2) >> 2, z >> 2, sampler);
    var optKey = holder.unwrapKey();
    if (optKey.isPresent()) {
      var idStr = ('' + optKey.get().location()).toLowerCase();
      // Для Техников исключаем чисто магические леса (чтобы срубленная древесина не блокировалась Законом Разделения)
      if (faction === 'tech' && (idStr.indexOf('thaumaturge:') === 0 || idStr.indexOf('ars_') === 0 || idStr.indexOf('occultism:') === 0)) {
        return '';
      }
      for (var i = 0; i < FOREST_BIOME_KEYWORDS.length; i++) {
        if (idStr.indexOf(FOREST_BIOME_KEYWORDS[i]) !== -1) return idStr;
      }
    }
  } catch (e) {}
  return '';
}

function findLargeNaturalIsland(level, centerX, centerZ, maxRadius, requireTrees, faction) {
  var chunkSource = level.getChunkSource();
  var gen = chunkSource.getGenerator();
  var rnd = chunkSource.randomState();
  var biomeSource = gen.getBiomeSource();
  var sampler = rnd.sampler();

  var limitR = Math.min(maxRadius, 2200);
  var step = requireTrees ? 112 : 64;
  var inlandSpan = requireTrees ? 80 : 28;
  var minThick = requireTrees ? 52 : 22;
  var bestFallbackCoords = null;
  var chosenCoords = null;
  var chosenBiome = '';

  // Математический поиск по функции плотности и биомам БЕЗ генерации чанков (~20 мс на сотни точек!)
  for (var r = 0; r <= limitR && !chosenCoords; r += step) {
    var candidates = [];
    if (r === 0) {
      candidates.push([centerX, centerZ]);
    } else {
      for (var dx = -r; dx <= r; dx += step) {
        candidates.push([centerX + dx, centerZ - r]);
        candidates.push([centerX + dx, centerZ + r]);
      }
      for (var dz = -r + step; dz <= r - step; dz += step) {
        candidates.push([centerX - r, centerZ + dz]);
        candidates.push([centerX + r, centerZ + dz]);
      }
    }
    for (var i = 0; i < candidates.length; i++) {
      var cx = candidates[i][0];
      var cz = candidates[i][1];
      var cInfo = sampleNoiseColumnFast(gen, rnd, level, cx, cz);
      if (!cInfo || cInfo.thickness < minThick) continue;

      // Проверяем, что точка находится глубоко внутри широкого континента, а не на краю обрыва
      var n1 = sampleNoiseColumnFast(gen, rnd, level, cx + inlandSpan, cz);
      if (!n1 || n1.thickness < 28) continue;
      var n2 = sampleNoiseColumnFast(gen, rnd, level, cx - inlandSpan, cz);
      if (!n2 || n2.thickness < 28) continue;
      var n3 = sampleNoiseColumnFast(gen, rnd, level, cx, cz + inlandSpan);
      if (!n3 || n3.thickness < 28) continue;
      var n4 = sampleNoiseColumnFast(gen, rnd, level, cx, cz - inlandSpan);
      if (!n4 || n4.thickness < 28) continue;

      if (!bestFallbackCoords) {
        bestFallbackCoords = [cx, cz];
      }

      if (!requireTrees) {
        chosenCoords = [cx, cz];
        break;
      }

      var fBiome = isForestedNoiseBiome(biomeSource, sampler, cx, cInfo.topY, cz, faction);
      if (fBiome) {
        chosenCoords = [cx, cz];
        chosenBiome = fBiome;
        break;
      }
    }
  }

  var win = chosenCoords || bestFallbackCoords;
  if (!win) return null;

  // Загружаем ТОЛЬКО ОДИН финальный чанк выбранного лесного континента!
  var fx = win[0];
  var fz = win[1];
  var fy = getSolidTopY(level, fx, fz);
  if (fy < 68) return null;

  var groundId = '' + level.getBlockState(new MCBlockPos(fx, fy - 1, fz)).block.id;
  if (groundId.indexOf('_log') !== -1 || groundId.indexOf('_wood') !== -1) {
    for (var adj = 2; adj <= 8; adj += 2) {
      var altY = getSolidTopY(level, fx + adj, fz);
      var altId = altY > 68 ? ('' + level.getBlockState(new MCBlockPos(fx + adj, altY - 1, fz)).block.id) : '_log';
      if (altY > 68 && altId.indexOf('_log') === -1) {
        fx = fx + adj;
        fy = altY;
        break;
      }
    }
  }

  if (chosenBiome) {
    console.info('[Arcanum & Machina] Найден лесной континент (' + chosenBiome + ') в [' + fx + ', ' + fy + ', ' + fz + ']');
  }
  return { x: fx, y: fy, z: fz };
}

function tryBlockState(idStr, fallbackState) {
  try {
    var b = Block.getBlock(idStr);
    if (b && b !== MCBlocks.AIR) return b.defaultBlockState();
  } catch (e) {}
  return fallbackState;
}

function sculptColossalIsland(level, cx, cy, cz, radius, faction) {
  console.info('[Arcanum & Machina] Скульптурирование биом-острова (' + faction + ') в [' + cx + ', ' + cy + ', ' + cz + '], R=' + radius + '...');
  var minChunkX = (cx - radius - 8) >> 4;
  var maxChunkX = (cx + radius + 8) >> 4;
  var minChunkZ = (cz - radius - 8) >> 4;
  var maxChunkZ = (cz + radius + 8) >> 4;
  for (var chx = minChunkX; chx <= maxChunkX; chx++) {
    for (var chz = minChunkZ; chz <= maxChunkZ; chz++) {
      level.getChunk(chx, chz);
    }
  }

  var stone = MCBlocks.STONE.defaultBlockState();
  var deepslate = MCBlocks.DEEPSLATE.defaultBlockState();
  var dirt = MCBlocks.DIRT.defaultBlockState();
  var grass = MCBlocks.GRASS_BLOCK.defaultBlockState();
  var moss = MCBlocks.MOSS_BLOCK.defaultBlockState();
  var water = MCBlocks.WATER.defaultBlockState();
  var coalOre = MCBlocks.COAL_ORE.defaultBlockState();
  var ironOre = MCBlocks.IRON_ORE.defaultBlockState();
  var copperOre = MCBlocks.COPPER_ORE.defaultBlockState();
  var goldOre = MCBlocks.DEEPSLATE_GOLD_ORE.defaultBlockState();
  var redstoneOre = MCBlocks.DEEPSLATE_REDSTONE_ORE.defaultBlockState();
  var lapisOre = MCBlocks.DEEPSLATE_LAPIS_ORE.defaultBlockState();
  var diamondOre = MCBlocks.DEEPSLATE_DIAMOND_ORE.defaultBlockState();
  var emeraldOre = MCBlocks.EMERALD_ORE.defaultBlockState();
  var amethyst = MCBlocks.AMETHYST_BLOCK.defaultBlockState();
  var tuff = MCBlocks.TUFF.defaultBlockState();

  var zincOre = tryBlockState('create:zinc_ore', ironOre);
  var deepZincOre = tryBlockState('create:deepslate_zinc_ore', goldOre);
  var tinOre = tryBlockState('modern_industrialization:tin_ore', copperOre);
  var leadOre = tryBlockState('modern_industrialization:deepslate_lead_ore', goldOre);
  var nickelOre = tryBlockState('modern_industrialization:deepslate_nickel_ore', ironOre);
  var bauxiteOre = tryBlockState('modern_industrialization:bauxite_ore', copperOre);
  var silverOre = tryBlockState('occultism:silver_ore_deepslate', lapisOre);
  var uraniniteOre = tryBlockState('powah:deepslate_uraninite_ore', redstoneOre);

  // Глубокий массивный корень континента (до ~105 блоков толщиной, уходящий в Deepslate!)
  var maxDepth = Math.min(106, Math.floor(radius * 0.82));

  for (var dx = -radius; dx <= radius; dx++) {
    for (var dz = -radius; dz <= radius; dz++) {
      var dist = Math.sqrt(dx * dx + dz * dz);
      var angle = Math.atan2(dz, dx);
      var contour = radius * (0.85 + 0.08 * Math.sin(3 * angle + 0.7) + 0.05 * Math.cos(5 * angle - 0.4) + 0.03 * Math.sin(7 * angle));
      if (dist > contour) continue;

      var norm = dist / contour;
      var hillFactor = (1 - norm) * (1 + norm * 0.6);
      var surfaceHill = Math.round(
        hillFactor * (5.5 * Math.sin(dx * 0.045) * Math.cos(dz * 0.045) + 3.2 * Math.cos((dx + dz) * 0.03))
      );
      var topOffset = dist <= 10 ? 0 : surfaceHill;
      var topY = cy + topOffset;

      var crag = (1 - norm) * (6.0 * Math.sin(dx * 0.16) * Math.cos(dz * 0.19) + 3.5 * Math.sin((dx - dz) * 0.29));
      var cone = maxDepth * Math.pow(1 - norm, 1.15);
      var thickness = Math.max(2, Math.round(cone + crag));
      var bottomY = Math.max(-32, topY - thickness);

      var wx = cx + dx;
      var wz = cz + dz;

      for (var y = bottomY; y <= topY; y++) {
        var state = stone;
        if (y === topY) {
          state = (faction === 'mage' && ((dx * 13 + dz * 7) & 7) === 0 && dist > 10) ? moss : grass;
        } else if (y >= topY - 3 || (y === topY - 4 && norm < 0.7)) {
          state = dirt;
        } else {
          var depthFromTop = topY - y;
          var hash = Math.abs((wx * 73428767 ^ wz * 912931 ^ y * 45679) | 0) % 1000;
          if (y < 42 || depthFromTop > 42) {
            state = deepslate;
            if (hash < 10) state = goldOre;
            else if (hash < 24) state = redstoneOre;
            else if (hash < 34) state = lapisOre;
            else if (hash < 41) state = diamondOre;
            else if (hash < 53) state = deepZincOre;
            else if (hash < 64) state = leadOre;
            else if (hash < 74) state = nickelOre;
            else if (hash < 84) state = silverOre;
            else if (hash < 91) state = uraniniteOre;
            else if (hash < 108 && faction === 'mage') state = amethyst;
            else if (hash < 125 && faction === 'tech') state = tuff;
          } else {
            if (hash < 24) state = coalOre;
            else if (hash < 48) state = ironOre;
            else if (hash < 70) state = copperOre;
            else if (hash < 86) state = zincOre;
            else if (hash < 100) state = tinOre;
            else if (hash < 112) state = bauxiteOre;
            else if (hash < 116) state = emeraldOre;
          }
        }
        level.setBlock(new MCBlockPos(wx, y, wz), state, 2);
      }
    }
  }

  if (radius >= 50) {
    var pondX = cx + 22;
    var pondZ = cz + 18;
    for (var px = -6; px <= 6; px++) {
      for (var pz = -6; pz <= 6; pz++) {
        if (px * px + pz * pz <= 28) {
          level.setBlock(new MCBlockPos(pondX + px, cy, pondZ + pz), water, 2);
          level.setBlock(new MCBlockPos(pondX + px, cy - 1, pondZ + pz), MCBlocks.CLAY.defaultBlockState(), 2);
        }
      }
    }
  }
}

function buildArrivalSanctum(level, cx, cy, cz, faction) {
  var air = MCBlocks.AIR.defaultBlockState();

  // На островах Магов и Техников НЕ сглаживаем рельеф и НЕ вырубаем деревья!
  // Ставим только аккуратный 3x3 рунический камень прямо под точкой прибытия, сохраняя 100% естественного биома.
  if (faction !== 'none') {
    var padMain = faction === 'mage'
      ? MCBlocks.POLISHED_DEEPSLATE.defaultBlockState()
      : MCBlocks.POLISHED_TUFF.defaultBlockState();
    var padCenter = faction === 'mage'
      ? MCBlocks.AMETHYST_BLOCK.defaultBlockState()
      : MCBlocks.COPPER_BLOCK.defaultBlockState();
    var padLight = faction === 'mage'
      ? MCBlocks.SEA_LANTERN.defaultBlockState()
      : MCBlocks.OCHRE_FROGLIGHT.defaultBlockState();

    for (var rx = -1; rx <= 1; rx++) {
      for (var rz = -1; rz <= 1; rz++) {
        var blk = (rx === 0 && rz === 0) ? padCenter : ((Math.abs(rx) === 1 && Math.abs(rz) === 1) ? padLight : padMain);
        level.setBlock(new MCBlockPos(cx + rx, cy - 1, cz + rz), blk, 2);
        // Освобождаем только 2 блока роста непосредственно над 3x3 камнем, не трогая кроны соседних деревьев
        for (var ry = 0; ry <= 2; ry++) {
          var abovePos = new MCBlockPos(cx + rx, cy + ry, cz + rz);
          var aboveId = '' + level.getBlockState(abovePos).block.id;
          if (aboveId.indexOf('_log') === -1 && aboveId.indexOf('_wood') === -1 || (rx === 0 && rz === 0)) {
            level.setBlock(abovePos, air, 2);
          }
        }
      }
    }
    return;
  }

  // Только Нейтральный Остров Равновесия имеет святилище спавна
  var floorMain = MCBlocks.STONE_BRICKS.defaultBlockState();
  var floorAccent = MCBlocks.CHISELED_STONE_BRICKS.defaultBlockState();
  var pillar = MCBlocks.SMOOTH_STONE.defaultBlockState();
  var light = MCBlocks.GLOWSTONE.defaultBlockState();

  for (var dx = -4; dx <= 4; dx++) {
    for (var dz = -4; dz <= 4; dz++) {
      if (Math.abs(dx) === 4 && Math.abs(dz) === 4) continue;
      var isBorder = Math.abs(dx) === 4 || Math.abs(dz) === 4 || (dx === 0 && dz === 0);
      level.setBlock(new MCBlockPos(cx + dx, cy - 1, cz + dz), isBorder ? floorAccent : floorMain, 2);
      for (var dy = 0; dy <= 5; dy++) {
        level.setBlock(new MCBlockPos(cx + dx, cy + dy, cz + dz), air, 2);
      }
    }
  }

  var corners = [[-3, -3], [-3, 3], [3, -3], [3, 3]];
  for (var i = 0; i < corners.length; i++) {
    var px = cx + corners[i][0];
    var pz = cz + corners[i][1];
    level.setBlock(new MCBlockPos(px, cy, pz), pillar, 2);
    level.setBlock(new MCBlockPos(px, cy + 1, pz), pillar, 2);
    level.setBlock(new MCBlockPos(px, cy + 2, pz), pillar, 2);
    level.setBlock(new MCBlockPos(px, cy + 3, pz), light, 2);
  }
}

function getIslandsStore(server) {
  var root = server.persistentData;
  if (!root.contains('arcanumIslands')) {
    root.put('arcanumIslands', {});
  }
  return root.getCompound('arcanumIslands');
}

function ensureIsland(server, key) {
  var def = ISLAND_DEFS[key];
  if (!def) return null;
  var overworld = server.overworld();
  var store = getIslandsStore(server);

  if (store.contains(key)) {
    var saved = store.getCompound(key);
    if (saved.getBoolean('ready')) {
      return {
        key: key,
        title: def.title,
        faction: def.faction,
        x: saved.getInt('x'),
        y: saved.getInt('y'),
        z: saved.getInt('z'),
        mode: '' + (saved.getString('mode') || 'saved')
      };
    }
  }

  var found = findLargeNaturalIsland(overworld, def.targetX, def.targetZ, def.searchRadius, def.faction !== 'none', def.faction);
  var mode = 'natural';
  if (!found) {
    mode = 'sculpted';
    sculptColossalIsland(overworld, def.targetX, def.baseY, def.targetZ, def.radius, def.faction);
    found = { x: def.targetX, y: def.baseY + 1, z: def.targetZ };
  }

  buildArrivalSanctum(overworld, found.x, found.y, found.z, def.faction);

  store.put(key, {
    ready: true,
    x: found.x,
    y: found.y,
    z: found.z,
    mode: mode
  });

  if (key === 'neutral') {
    overworld.setDefaultSpawnPos(new MCBlockPos(found.x, found.y, found.z), 0);
  }

  console.info('[Arcanum & Machina] Остров "' + def.title + '" готов: [' + found.x + ', ' + found.y + ', ' + found.z + '] (' + mode + ')');
  return {
    key: key,
    title: def.title,
    faction: def.faction,
    x: found.x,
    y: found.y,
    z: found.z,
    mode: mode
  };
}

function setCustomIslandPos(server, key, x, y, z) {
  var def = ISLAND_DEFS[key];
  if (!def) return null;
  var store = getIslandsStore(server);
  store.put(key, {
    ready: true,
    x: Math.floor(x),
    y: Math.floor(y),
    z: Math.floor(z),
    mode: 'custom'
  });
  if (key === 'neutral') {
    server.overworld().setDefaultSpawnPos(new MCBlockPos(Math.floor(x), Math.floor(y), Math.floor(z)), 0);
  }
  return ensureIsland(server, key);
}

function getIslandCounts(server) {
  var root = server.persistentData;
  if (!root.contains('arcanumCounts')) {
    root.put('arcanumCounts', { mage1: 0, mage2: 0, tech1: 0, tech2: 0 });
  }
  return root.getCompound('arcanumCounts');
}

function pickBalancedIsland(server, faction) {
  var c = getIslandCounts(server);
  if (faction === 'mage') {
    return c.getInt('mage1') <= c.getInt('mage2') ? 'mage1' : 'mage2';
  }
  return c.getInt('tech1') <= c.getInt('tech2') ? 'tech1' : 'tech2';
}

function isInsideNeutralSpawnProtection(server, level, blockPos) {
  if (('' + level.dimension) !== 'minecraft:overworld') return false;
  var store = getIslandsStore(server);
  if (!store.contains('neutral')) return false;
  var n = store.getCompound('neutral');
  var dx = blockPos.getX() - n.getInt('x');
  var dz = blockPos.getZ() - n.getInt('z');
  return (dx * dx + dz * dz) <= (42 * 42);
}

BlockEvents.broken(function(event) {
  var player = event.entity;
  if (!player || !player.isPlayer || !player.isPlayer() || event.level.isClientSide()) return;
  if (player.isCreative() || player.isOp()) return;
  if (isInsideNeutralSpawnProtection(event.server, event.level, event.block.pos)) {
    player.setStatusMessage(Text.of('§e⚖ Нейтральный остров защищён. Выберите свой Путь (клавиша H или ПКМ звездой)!'));
    event.cancel();
  }
});

BlockEvents.placed(function(event) {
  var player = event.entity;
  if (!player || !player.isPlayer || !player.isPlayer() || event.level.isClientSide()) return;
  if (player.isCreative() || player.isOp()) return;
  if (isInsideNeutralSpawnProtection(event.server, event.level, event.block.pos)) {
    player.setStatusMessage(Text.of('§e⚖ Нейтральный остров защищён. Выберите свой Путь (клавиша H или ПКМ звездой)!'));
    event.cancel();
  }
});

ServerEvents.loaded(function(event) {
  ensureIsland(event.server, 'neutral');
});

// ---------- 5. ОТКРЫТИЕ ПОЛНОЭКРАННОГО КАСТОМНОГО UI И НАДЁЖНАЯ ТЕЛЕПОРТАЦИЯ ----------

function teleportToIsland(player, island) {
  var server = player.server;
  var overworld = server.overworld();
  overworld.getChunk(island.x >> 4, island.z >> 4);
  var pname = '' + player.username;
  var tx = island.x + 0.5;
  var ty = island.y + 0.5;
  var tz = island.z + 0.5;

  // Выполняем с правами сервера (permission 4), чтобы гарантированно работало даже в Выживании без читов!
  server.runCommandSilent('effect give ' + pname + ' minecraft:resistance 14 4 true');
  server.runCommandSilent('effect give ' + pname + ' minecraft:slow_falling 12 0 true');
  server.runCommandSilent('execute in minecraft:overworld run tp ' + pname + ' ' + tx + ' ' + ty + ' ' + tz + ' 0 0');
  server.runCommandSilent('execute in minecraft:overworld run spawnpoint ' + pname + ' ' + island.x + ' ' + island.y + ' ' + island.z);

  try {
    if (('' + player.level.dimension) === 'minecraft:overworld') {
      player.connection.teleport(tx, ty, tz, 0, 0);
    }
  } catch (e) {}
}

var UNWANTED_STARTER_TOOL_PATTERNS = [
  '_pickaxe',
  '_axe',
  '_shovel',
  '_hoe',
  '_sword',
  'minecraft:bow',
  'minecraft:crossbow',
  'minecraft:shield',
  'minecraft:arrow',
  'minecraft:leather_helmet',
  'minecraft:leather_chestplate',
  'minecraft:leather_leggings',
  'minecraft:leather_boots',
  'minecraft:iron_helmet',
  'minecraft:iron_chestplate',
  'minecraft:iron_leggings',
  'minecraft:iron_boots',
  'crafting_on_a_stick:'
];

function clearUnwantedStarterGear(player) {
  if (!player) return;
  var inv = player.inventory;
  var changed = false;
  for (var i = 0; i < inv.containerSize; i++) {
    var st = inv.getItem(i);
    if (!st || st.isEmpty()) continue;
    var id = '' + st.id;
    var remove = false;
    for (var p = 0; p < UNWANTED_STARTER_TOOL_PATTERNS.length; p++) {
      if (id.indexOf(UNWANTED_STARTER_TOOL_PATTERNS[p]) !== -1) {
        remove = true;
        break;
      }
    }
    if (remove) {
      st.setCount(0);
      inv.removeItemNoUpdate(i);
      changed = true;
    }
  }
  if (changed) {
    try { player.inventoryMenu.broadcastFullState(); } catch (e) {}
  }
}

function grantStarterKit(player, faction) {
  if (player.stages.has('starter_received')) return;
  player.stages.add('starter_received');
  clearUnwantedStarterGear(player);

  // Выдаём ТОЛЬКО стартовые фракционные принадлежности (без кирок, топоров, лопат, луков, еды и брёвен!)
  if (faction === 'mage') {
    try { player.give(Item.of('ars_nouveau:worn_notebook', 1)); } catch (e) {}
    try { player.give(Item.of('ars_nouveau:novice_spell_book', 1)); } catch (e) {}
    try { player.give(Item.of('minecraft:amethyst_shard', 4)); } catch (e) {}
    try { player.give(Item.of('aeronautics:levitite', 2)); } catch (e) {}
    // Сбрасываем авто-ачивку Hex Casting, чтобы Маг гарантированно получил Хекс-Учебник после выбора пути
    try { player.server.runCommandSilent('advancement revoke ' + player.username + ' only hexcasting:grant_patchi_book'); } catch (e) {}
  } else if (faction === 'tech') {
    try { player.give(Item.of('create:wrench', 1)); } catch (e) {}
    try { player.give(Item.of('create:goggles', 1)); } catch (e) {}
    try { player.give(Item.of('create:andesite_alloy', 8)); } catch (e) {}
    try { player.give(Item.of('modern_industrialization:guidebook', 1)); } catch (e) {}
    grantTechExpeditionBonus(player);
  }
}

function giveStackDirect(player, itemId, count) {
  try {
    var st = Item.of(itemId, count || 1);
    if (!player.addItem(st) && !st.isEmpty()) {
      player.give(st);
    }
  } catch (e) {
    console.error('[Arcanum & Machina] giveStackDirect error: ' + e);
  }
}

function grantTechExpeditionBonus(player) {
  if (!player || player.stages.has('tech_expedition_kit_v1')) return false;
  player.stages.add('tech_expedition_kit_v1');
  giveStackDirect(player, 'createoreexcavation:vein_finder', 1);
  giveStackDirect(player, 'create:potato_cannon', 1);
  giveStackDirect(player, 'minecraft:baked_potato', 32);
  try { player.inventoryMenu.broadcastChanges(); } catch (e2) {}
  return true;
}

function openFactionSelectionGUI(player, forceAllowChange) {
  if (!player) return;
  if (forceAllowChange) {
    player.persistentData.putBoolean('allowFactionChange', true);
  }
  var counts = getIslandCounts(player.server);
  var curFaction = (forceAllowChange || player.persistentData.getBoolean('allowFactionChange'))
    ? 'none'
    : getPlayerFaction(player);
  if (ArcanumUiMod) {
    ArcanumUiMod.openForPlayer(
      player,
      counts.getInt('mage1'),
      counts.getInt('mage2'),
      counts.getInt('tech1'),
      counts.getInt('tech2'),
      curFaction
    );
    return;
  }
  sendChooseChatPrompt(player);
}

function assignPlayerPath(player, choiceInput, forceAdmin) {
  var current = getPlayerFaction(player);
  if (current !== 'none' && !forceAdmin) {
    var label = current === 'mage' ? '§dМагов (Путь Арканы)' : '§6Техников (Путь Механики)';
    player.tell(Text.of('§cВы уже выбрали сторону ' + label + '§c! Возврат на остров: §e/island_home'));
    return false;
  }

  var islandKey = ('' + (choiceInput || '')).trim().toLowerCase();
  if (islandKey === 'mage' || islandKey === 'magic') {
    islandKey = pickBalancedIsland(player.server, 'mage');
  } else if (islandKey === 'tech' || islandKey === 'engineer') {
    islandKey = pickBalancedIsland(player.server, 'tech');
  }

  if (!VALID_FACTION_ISLANDS[islandKey]) {
    openFactionSelectionGUI(player);
    return false;
  }

  var faction = islandKey.indexOf('mage') === 0 ? 'mage' : 'tech';

  player.stages.remove('faction_mage');
  player.stages.remove('faction_tech');
  player.stages.remove('island_mage1');
  player.stages.remove('island_mage2');
  player.stages.remove('island_tech1');
  player.stages.remove('island_tech2');

  player.stages.add(faction === 'mage' ? 'faction_mage' : 'faction_tech');
  player.stages.add('island_' + islandKey);

  var counts = getIslandCounts(player.server);
  counts.putInt(islandKey, counts.getInt(islandKey) + 1);

  removeSelectorStars(player);

  player.tell(Text.of('§e✦ Подготовка вашего парящего острова и перемещение...'));
  var island = ensureIsland(player.server, islandKey);
  player.persistentData.putString('homeIsland', islandKey);

  sweepPlayerInventory(player);
  teleportToIsland(player, island);
  grantStarterKit(player, faction);
  removeSelectorStars(player);
  player.server.scheduleInTicks(3, function() {
    removeSelectorStars(player);
  });

  if (faction === 'mage') {
    player.tell(Text.of('§d✦ Вы вступили на Путь Арканы! §7Ваш дом: §f' + island.title + ' §8[' + island.x + ', ' + island.y + ', ' + island.z + ']'));
    player.tell(Text.of('§b⛵ Вам доступно строительство Магических Дирижаблей на кристаллах Левитита и парусах из цветомага!'));
    player.server.runCommandSilent('playsound minecraft:block.enchantment_table.use master ' + player.username + ' ~ ~ ~ 1.0 1.0');
  } else {
    player.tell(Text.of('§6⚙ Вы вступили на Путь Механики! §7Ваш дом: §f' + island.title + ' §8[' + island.x + ', ' + island.y + ', ' + island.z + ']'));
    player.tell(Text.of('§e⛵ Вам доступно строительство Бронедирижаблей на винтах, котлах и дизельных двигателях!'));
    player.server.runCommandSilent('playsound minecraft:block.anvil.use master ' + player.username + ' ~ ~ ~ 0.85 1.15');
  }
  console.info('[Arcanum & Machina] Игрок ' + player.username + ' выбрал ' + islandKey + ' -> телепортирован на [' + island.x + ', ' + island.y + ', ' + island.z + ']');
  return true;
}

function sendChooseChatPrompt(player) {
  player.tell(Text.of('§8================================================'));
  player.tell(Text.of('§f✦ §bДобро пожаловать в мир Arcanum & Machina! §f⚙'));
  player.tell(Text.of('§7Откройте меню выбора: клавиша §e[H]§7, §eПКМ звездой§7 в хотбаре или §e/choose_path'));
  player.tell(Text.of('§8================================================'));
}

PlayerEvents.loggedIn(function(event) {
  var player = event.player;
  if (!player) return;

  var faction = getPlayerFaction(player);
  if (faction === 'none') {
    if (!player.stages.has('spawn_tools_cleared')) {
      player.stages.add('spawn_tools_cleared');
      clearUnwantedStarterGear(player);
      event.server.scheduleInTicks(8, function() {
        if (player.isAlive() && getPlayerFaction(player) === 'none') clearUnwantedStarterGear(player);
      });
      event.server.scheduleInTicks(28, function() {
        if (player.isAlive() && getPlayerFaction(player) === 'none') clearUnwantedStarterGear(player);
      });
    }
    var neutral = ensureIsland(event.server, 'neutral');
    var dx = player.x - neutral.x;
    var dz = player.z - neutral.z;
    if (!player.isCreative() && !player.isSpectator() && (dx * dx + dz * dz > 64 * 64 || player.y < 60)) {
      teleportToIsland(player, neutral);
    }
    giveSelectorStarIfMissing(player);
    sendChooseChatPrompt(player);
    event.server.scheduleInTicks(35, function() {
      if (player.isAlive() && getPlayerFaction(player) === 'none') {
        openFactionSelectionGUI(player);
      }
    });
  } else {
    removeSelectorStars(player);
    sweepPlayerInventory(player);
    event.server.scheduleInTicks(2, function() {
      if (player.isAlive()) sweepPlayerInventory(player);
    });
    event.server.scheduleInTicks(15, function() {
      if (player.isAlive()) sweepPlayerInventory(player);
    });
  }
});

PlayerEvents.respawned(function(event) {
  var player = event.player;
  if (!player) return;
  event.server.scheduleInTicks(1, function() {
    if (player.isAlive()) sweepPlayerInventory(player);
  });
  event.server.scheduleInTicks(10, function() {
    if (player.isAlive()) sweepPlayerInventory(player);
  });
  var faction = getPlayerFaction(player);
  if (faction === 'none') {
    if (!player.stages.has('spawn_tools_cleared')) {
      player.stages.add('spawn_tools_cleared');
      clearUnwantedStarterGear(player);
      event.server.scheduleInTicks(8, function() {
        if (player.isAlive() && getPlayerFaction(player) === 'none') clearUnwantedStarterGear(player);
      });
      event.server.scheduleInTicks(28, function() {
        if (player.isAlive() && getPlayerFaction(player) === 'none') clearUnwantedStarterGear(player);
      });
    }
    var neutral = ensureIsland(event.server, 'neutral');
    teleportToIsland(player, neutral);
    giveSelectorStarIfMissing(player);
    event.server.scheduleInTicks(30, function() {
      if (player.isAlive() && getPlayerFaction(player) === 'none') {
        openFactionSelectionGUI(player);
      }
    });
    return;
  }
  var homeKey = '' + (player.persistentData.getString('homeIsland') || '');
  if (homeKey && ISLAND_DEFS[homeKey]) {
    var neutralPos = ensureIsland(event.server, 'neutral');
    var distSqToNeutral = (player.x - neutralPos.x) * (player.x - neutralPos.x) + (player.z - neutralPos.z) * (player.z - neutralPos.z);
    if (distSqToNeutral <= 48 * 48) {
      var homeIsland = ensureIsland(event.server, homeKey);
      teleportToIsland(player, homeIsland);
    }
  }
});

// ---------- 6. ПУБЛИЧНЫЕ И АДМИНСКИЕ КОМАНДЫ ----------

function formatFactionBadge(faction) {
  if (faction === 'mage') return '§d✦ Путь Арканы (Маг)';
  if (faction === 'tech') return '§6⚙ Путь Механики (Техник)';
  return '§7○ Не выбрана (Нейтральный остров)';
}

function getOnlineSideSummary(server) {
  var mages = [];
  var techs = [];
  var neutrals = [];
  var list = server.players;
  for (var i = 0; i < list.size(); i++) {
    var p = list.get(i);
    var f = getPlayerFaction(p);
    if (f === 'mage') mages.push('' + p.username);
    else if (f === 'tech') techs.push('' + p.username);
    else neutrals.push('' + p.username);
  }
  return { mages: mages, techs: techs, neutrals: neutrals };
}

function tellResponder(responder, msg) {
  if (!responder) return;
  if (typeof responder.tell === 'function') {
    responder.tell(Text.of(msg));
  } else if (typeof responder.respond === 'function') {
    responder.respond(Text.of(msg));
  } else if (typeof responder.sendSuccess === 'function') {
    responder.sendSuccess(function() { return Text.of(msg); }, false);
  }
}

function inspectPlayerSide(responder, server, targetPlayer) {
  if (!targetPlayer) {
    tellResponder(responder, '§cИгрок не найден в сети.');
    return 0;
  }
  var faction = getPlayerFaction(targetPlayer);
  var homeKey = '' + (targetPlayer.persistentData.getString('homeIsland') || '');
  var homeTitle = (homeKey && ISLAND_DEFS[homeKey]) ? ISLAND_DEFS[homeKey].title : 'Нейтральный Остров Равновесия';
  var store = getIslandsStore(server);
  var coordsText = '';
  if (homeKey && store.contains(homeKey)) {
    var s = store.getCompound(homeKey);
    coordsText = ' §8[' + s.getInt('x') + ', ' + s.getInt('y') + ', ' + s.getInt('z') + ']';
  }
  var summary = getOnlineSideSummary(server);

  tellResponder(responder, '§8------------------------------------------------');
  tellResponder(responder, '§fИгрок: §e' + targetPlayer.username + ' §8| §fСторона: ' + formatFactionBadge(faction));
  tellResponder(responder, '§7Домашний остров: §f' + homeTitle + coordsText);
  tellResponder(responder, '§7Баланс онлайн: §d✦ Маги: ' + summary.mages.length + ' §8| §6⚙ Техники: ' + summary.techs.length + (summary.neutrals.length > 0 ? ' §8| §7Выбирают: ' + summary.neutrals.length : ''));
  tellResponder(responder, '§8------------------------------------------------');
  return 1;
}

function listAllOnlineSides(responder, server) {
  var summary = getOnlineSideSummary(server);
  tellResponder(responder, '§8================ §f✦ Стороны Онлайн ⚙ §8================');
  tellResponder(responder, '§d✦ Маги (' + summary.mages.length + '): §f' + (summary.mages.length ? summary.mages.join(', ') : '§8нет в сети'));
  tellResponder(responder, '§6⚙ Техники (' + summary.techs.length + '): §f' + (summary.techs.length ? summary.techs.join(', ') : '§8нет в сети'));
  if (summary.neutrals.length > 0) {
    tellResponder(responder, '§7○ Не выбрали (' + summary.neutrals.length + '): §f' + summary.neutrals.join(', '));
  }
  tellResponder(responder, '§8====================================================');
  return 1;
}

function resetPlayerFactionState(server, target) {
  target.stages.remove('faction_mage');
  target.stages.remove('faction_tech');
  target.stages.remove('island_mage1');
  target.stages.remove('island_mage2');
  target.stages.remove('island_tech1');
  target.stages.remove('island_tech2');
  target.persistentData.remove('homeIsland');
  target.persistentData.putBoolean('allowFactionChange', true);
  var neutralTarget = ensureIsland(server, 'neutral');
  teleportToIsland(target, neutralTarget);
  giveSelectorStarIfMissing(target);
  sweepPlayerInventory(target);
  openFactionSelectionGUI(target, true);
}

function adminApplySideChange(responder, server, target, rawChoice) {
  if (!target) {
    tellResponder(responder, '§cИгрок не найден в сети.');
    return 0;
  }
  var choice = ('' + (rawChoice || '')).trim().toLowerCase();
  if (choice === 'reset' || choice === 'none') {
    resetPlayerFactionState(server, target);
    target.tell(Text.of('§e✦ Оператор сбросил вашу сторону. Выберите новый путь в открывшемся меню!'));
    tellResponder(responder, '§aСторона игрока §f' + target.username + ' §aсброшена, открыто меню выбора.');
    return 1;
  }
  if (choice === 'menu' || choice === 'gui') {
    openFactionSelectionGUI(target, true);
    target.tell(Text.of('§e✦ Оператор открыл вам меню смены стороны и острова!'));
    tellResponder(responder, '§aИгроку §f' + target.username + ' §aоткрыто меню выбора стороны.');
    return 1;
  }
  if (choice !== 'mage' && choice !== 'tech' && !VALID_FACTION_ISLANDS[choice]) {
    tellResponder(responder, '§cУкажите: mage, tech, mage1, mage2, tech1, tech2, menu или reset');
    return 0;
  }
  assignPlayerPath(target, choice, true);
  tellResponder(responder, '§aИгроку §f' + target.username + ' §aустановлена сторона: ' + formatFactionBadge(getPlayerFaction(target)) + ' §7(' + target.persistentData.getString('homeIsland') + ').');
  return 1;
}

// Brigadier-регистрация с автодополнением по Tab: /side, /sides, /sidemenu, /setside
ServerEvents.commandRegistry(function(event) {
  var Commands = event.commands;
  var Arguments = event.arguments;

  // 1) /side [ник] — доступно всем игрокам (проверка своей или чужой стороны)
  event.register(
    Commands.literal('side')
      .executes(function(ctx) {
        var src = ctx.source;
        var srv = src.server;
        var selfPlayer = src.player;
        if (!selfPlayer) return listAllOnlineSides(src, srv);
        return inspectPlayerSide(selfPlayer, srv, selfPlayer);
      })
      .then(
        Commands.literal('list').executes(function(ctx) {
          var src = ctx.source;
          return listAllOnlineSides(src.player || src, src.server);
        })
      )
      .then(
        Commands.argument('player', Arguments.PLAYER.create(event))
          .executes(function(ctx) {
            var src = ctx.source;
            var target = Arguments.PLAYER.getResult(ctx, 'player');
            return inspectPlayerSide(src.player || src, src.server, target);
          })
      )
  );

  // 2) /sides — сводка всех онлайн-игроков по сторонам (доступно всем)
  event.register(
    Commands.literal('sides')
      .executes(function(ctx) {
        var src = ctx.source;
        return listAllOnlineSides(src.player || src, src.server);
      })
  );

  // 3) /sidemenu [ник] — для операторов: открыть игроку меню выбора/смены стороны
  event.register(
    Commands.literal('sidemenu')
      .requires(function(src) { return src.hasPermission(2); })
      .executes(function(ctx) {
        var src = ctx.source;
        var selfPlayer = src.player;
        if (!selfPlayer) {
          tellResponder(src, '§cУкажите ник игрока: /sidemenu <ник>');
          return 0;
        }
        openFactionSelectionGUI(selfPlayer, true);
        tellResponder(selfPlayer, '§aОткрыто меню смены стороны и острова.');
        return 1;
      })
      .then(
        Commands.argument('player', Arguments.PLAYER.create(event))
          .executes(function(ctx) {
            var src = ctx.source;
            var target = Arguments.PLAYER.getResult(ctx, 'player');
            openFactionSelectionGUI(target, true);
            target.tell(Text.of('§e✦ Оператор открыл вам меню смены Пути и Острова!'));
            tellResponder(src.player || src, '§aИгроку §f' + target.username + ' §aоткрыто меню выбора/смены стороны.');
            return 1;
          })
      )
  );

  // 4) /setside <ник> <mage|tech|mage1|mage2|tech1|tech2|menu|reset> — для операторов
  var sideChoices = ['mage', 'tech', 'mage1', 'mage2', 'tech1', 'tech2', 'menu', 'reset'];
  var playerArgNode = Commands.argument('player', Arguments.PLAYER.create(event));
  for (var ci = 0; ci < sideChoices.length; ci++) {
    (function(choiceLiteral) {
      playerArgNode = playerArgNode.then(
        Commands.literal(choiceLiteral).executes(function(ctx) {
          var src = ctx.source;
          var target = Arguments.PLAYER.getResult(ctx, 'player');
          return adminApplySideChange(src.player || src, src.server, target, choiceLiteral);
        })
      );
    })(sideChoices[ci]);
  }
  event.register(
    Commands.literal('setside')
      .requires(function(src) { return src.hasPermission(2); })
      .then(playerArgNode)
  );
});

ServerEvents.basicPublicCommand('choose_path', function(event) {
  var player = event.player;
  if (!player) return;
  var arg = ('' + (event.input || '')).trim().toLowerCase();
  if (!arg || arg === 'menu' || arg === 'gui') {
    openFactionSelectionGUI(player, false);
    return;
  }
  assignPlayerPath(player, arg, false);
});

ServerEvents.basicPublicCommand('island_home', function(event) {
  var player = event.player;
  if (!player) return;
  var faction = getPlayerFaction(player);
  if (faction === 'none') {
    var neutral = ensureIsland(player.server, 'neutral');
    teleportToIsland(player, neutral);
    openFactionSelectionGUI(player, false);
    return;
  }
  var now = Date.now();
  var lastTp = player.persistentData.getLong('lastIslandHomeMs') || 0;
  if (now - lastTp < 300000 && !player.isOp()) {
    var leftSec = Math.ceil((300000 - (now - lastTp)) / 1000);
    player.tell(Text.of('§cПодождите ещё ' + leftSec + ' сек. перед повторным перемещением на маяк острова.'));
    return;
  }
  var homeKey = '' + (player.persistentData.getString('homeIsland') || (faction === 'mage' ? 'mage1' : 'tech1'));
  var island = ensureIsland(player.server, homeKey);
  player.persistentData.putLong('lastIslandHomeMs', now);
  teleportToIsland(player, island);
  player.tell(Text.of('§aПеремещение на ' + island.title + '...'));
});

ServerEvents.basicCommand('arcanum', function(event) {
  var raw = ('' + (event.input || '')).trim();
  var parts = raw ? raw.split(/\s+/) : ['status'];
  var sub = (parts[0] || 'status').toLowerCase();
  var server = event.level.server;
  var sender = event.player;

  // Вызывается сетевым пакетом кастомного полноэкранного UI (ArcanumUiMod) при клике по карточке острова
  if (sub === 'selfselect' && sender) {
    var picked = (parts[1] || '').toLowerCase();
    var canChange = sender.persistentData.getBoolean('allowFactionChange');
    if (canChange) {
      sender.persistentData.remove('allowFactionChange');
    }
    assignPlayerPath(sender, picked, canChange);
    return;
  }

  // Вызывается сетевым пакетом кастомного UI при нажатии горячей клавиши H
  if (sub === 'openui_self' && sender) {
    openFactionSelectionGUI(sender, false);
    return;
  }

  if (sub === 'check' || sub === 'whois') {
    var checkName = parts[1];
    var checkTarget = checkName ? server.getPlayer(checkName) : sender;
    if (!checkTarget) {
      listAllOnlineSides(sender || event, server);
      return;
    }
    inspectPlayerSide(sender || event, server, checkTarget);
    return;
  }

  if (sub === 'menu') {
    var menuName = parts[1];
    var menuTarget = menuName ? server.getPlayer(menuName) : sender;
    if (!menuTarget) {
      event.respond(Text.of('§cИгрок не найден в сети. Использование: /arcanum menu <ник>'));
      return;
    }
    openFactionSelectionGUI(menuTarget, true);
    menuTarget.tell(Text.of('§e✦ Оператор открыл вам меню выбора/смены Пути и Острова!'));
    event.respond(Text.of('§aИгроку ' + menuTarget.username + ' открыто меню выбора стороны.'));
    return;
  }

  if (sub === 'status') {
    var store = getIslandsStore(server);
    var counts = getIslandCounts(server);
    event.respond(Text.of('§b=== Arcanum & Machina: Статус Островов ==='));
    for (var i = 0; i < ISLAND_KEYS.length; i++) {
      var k = ISLAND_KEYS[i];
      var def = ISLAND_DEFS[k];
      if (store.contains(k)) {
        var s = store.getCompound(k);
        var pop = k === 'neutral' ? '-' : counts.getInt(k);
        event.respond(Text.of('§e' + k + '§7: ' + def.title + ' §f[' + s.getInt('x') + ', ' + s.getInt('y') + ', ' + s.getInt('z') + '] §8(' + s.getString('mode') + ', игроков: ' + pop + ')'));
      } else {
        event.respond(Text.of('§e' + k + '§7: ' + def.title + ' §8(ожидает инициализации около [' + def.targetX + ', ~' + def.baseY + ', ' + def.targetZ + '])'));
      }
    }
    return;
  }

  // Тест генерации всех 5 островов с консоли сервера
  if (sub === 'initall') {
    var ov = server.overworld();
    for (var j = 0; j < ISLAND_KEYS.length; j++) {
      var ik = ISLAND_KEYS[j];
      var isl = ensureIsland(server, ik);
      if (ov && isl) {
        var topAtCenter = getSolidTopY(ov, isl.x, isl.z);
        var bottomAtCenter = topAtCenter;
        for (var scanY = topAtCenter - 1; scanY >= -60; scanY--) {
          var stScan = ov.getBlockState(new MCBlockPos(isl.x, scanY, isl.z));
          if (!stScan.isAir()) bottomAtCenter = scanY;
        }
        var voidBottomAir = ov.getBlockState(new MCBlockPos(isl.x, -60, isl.z)).isAir();
        var treesNear = countTreesInLoadedChunk(ov, isl.x, isl.z);
        var minSurf = 999;
        var maxSurf = -999;
        var mGen = ov.getChunkSource().getGenerator();
        var mRnd = ov.getChunkSource().randomState();
        for (var rx = -32; rx <= 32; rx += 16) {
          for (var rz = -32; rz <= 32; rz += 16) {
            var sc = sampleNoiseColumnFast(mGen, mRnd, ov, isl.x + rx, isl.z + rz);
            if (sc) {
              if (sc.topY < minSurf) minSurf = sc.topY;
              if (sc.topY > maxSurf) maxSurf = sc.topY;
            }
          }
        }
        console.info('[Arcanum & Machina] METRICS ' + ik + ' (' + isl.mode + '): pos=[' + isl.x + ',' + isl.y + ',' + isl.z + '] thickness=' + Math.max(0, topAtCenter - bottomAtCenter) + ' relief=' + Math.max(0, maxSurf - minSurf) + ' chunkTrees=' + treesNear + '/9 voidClean=' + voidBottomAir);
      }
    }
    console.info('[Arcanum & Machina] INITALL: все 5 островов успешно инициализированы!');
    event.respond(Text.of('§aВсе 5 островов инициализированы.'));
    return;
  }

  if (sub === 'tp' && sender) {
    var tpKey = (parts[1] || '').toLowerCase();
    if (!ISLAND_DEFS[tpKey]) {
      event.respond(Text.of('§cУкажите остров: neutral, mage1, mage2, tech1, tech2'));
      return;
    }
    var tpIsland = ensureIsland(server, tpKey);
    teleportToIsland(sender, tpIsland);
    event.respond(Text.of('§aТелепортация на ' + tpIsland.title + ' [' + tpIsland.x + ', ' + tpIsland.y + ', ' + tpIsland.z + ']'));
    return;
  }

  if (sub === 'setisland' && sender) {
    var setKey = (parts[1] || '').toLowerCase();
    if (!ISLAND_DEFS[setKey]) {
      event.respond(Text.of('§cУкажите остров: neutral, mage1, mage2, tech1, tech2'));
      return;
    }
    var updated = setCustomIslandPos(server, setKey, sender.x, sender.y, sender.z);
    event.respond(Text.of('§aТочка острова ' + updated.title + ' установлена на [' + updated.x + ', ' + updated.y + ', ' + updated.z + ']'));
    return;
  }

  if (sub === 'reset') {
    var targetName = parts[1];
    var target = targetName ? server.getPlayer(targetName) : sender;
    if (!target) {
      event.respond(Text.of('§cИгрок не найден в сети.'));
      return;
    }
    resetPlayerFactionState(server, target);
    event.respond(Text.of('§aВыбор стороны игрока ' + target.username + ' сброшен. Игрок возвращён на Нейтральный остров.'));
    return;
  }

  if (sub === 'setfaction' || sub === 'set') {
    var sfName = parts[1];
    var sfChoice = (parts[2] || '').toLowerCase();
    var sfTarget = server.getPlayer(sfName || '');
    if (!sfTarget || !sfChoice) {
      event.respond(Text.of('§cИспользование: /arcanum setfaction <ник> <mage|tech|mage1|mage2|tech1|tech2|menu|reset>'));
      return;
    }
    adminApplySideChange(sender || event, server, sfTarget, sfChoice);
    return;
  }

  if (sub === 'testlock' && sender) {
    if (sender.stages.has('enforce_in_creative')) {
      sender.stages.remove('enforce_in_creative');
      event.respond(Text.of('§eПроверка выброса предметов в Creative ВЫКЛЮЧЕНА.'));
    } else {
      sender.stages.add('enforce_in_creative');
      sweepPlayerInventory(sender);
      event.respond(Text.of('§aПроверка выброса предметов в Creative ВКЛЮЧЕНА.'));
    }
    return;
  }

  event.respond(Text.of('§eКоманды: /side [ник] | /sides | /sidemenu <ник> | /setside <ник> <mage|tech|mage1|mage2|tech1|tech2|reset> | /arcanum status | tp <key> | setisland <key>'));
});
