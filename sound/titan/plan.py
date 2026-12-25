"""자리마다 무엇을 겹치는지 적은 표. 변형 하나가 Cut 목록 하나다.

몸통은 완성된 타격음이 맡고, 쇠와 돌의 결은 얇게 얹는다. 시간 차례는 화면에 맞춰 둔 황동 거신의 소리(rec)를 따른다."""
from mix import Cut

RAW, PRO, REC = 'raw/{}_p1_s{}', 'pro/{}', 'rec/{}_brass_{:02d}'


def raw(name, take, start=0, long=None, db=0, **k): return Cut(RAW.format(name, take), start, long, db, **k)
def pro(name, start=0, long=None, db=0, **k): return Cut(PRO.format(name), start, long, db, **k)
def deep(db, **k): return Cut(PRO.format(BALL), 0, None, db, high=130, **k)
def rec(name, take=1, start=0, long=None, db=0, **k): return Cut(REC.format(name, take) if '_' not in name else f'rec/{name}_{take:02d}', start, long, db, **k)


# 자주 쓰는 전문가 녹음
BOOM = 'W_a_P_Sci_Fi_Hit_3'
IRON = 'bz_BC0290_demolisher_metal_impact_002'
THUD = 'bz_BC0286_invader_debris_impact_011'
BALL = 'GS_cannonball_impact_005'
FOOT = 'bz_BC0284_soundwave_robot_footsteps_001'
RUST = 'bz_BC0290_demolisher_robot_mechanical_footsteps_rusty_creak_005'
RUBBLE = 'bz_BC0290_demolisher_debris_rubble_texture_004'
RUIN = 'bz_BC0275_building_collapse_debris_falling_rock_rubble_glass_010'
CAVE = 'bz_BC0275_building_collapse_debris_falling_rock_rubble_008'
ROCKS = 'bz_BC0287_annihilation_debris_falling_rock_001'
GROAN = 'bz_BC0284_soundwave_robot_metal_texture_011'
SHIFT = 'bz_BC0284_soundwave_robot_transformation_texture_036'
GEARS = 'bz_BC0287_annihilation_mech_mechanical_texture_sequence_035'
STEAM = 'bz_BC0290_demolisher_pneumatic_texture_007'
SONIC = 'bz_BC0288_combat_drone_jet_texture_sonic_boom_002'
DRONE = 'bz_BC0288_combat_drone_weapon_explosion_004'
MORTAR = 'bz_BC0277_explosion_mortar_002_01'
TUBE = 'bz_BC0277_weapon_smoke_grenade_launcher_003'
MECHGUN = 'bz_BC0287_annihilation_mech_weapon_scifi_shot_004'
SHIP = 'GS_broadside_001'
SLASH = 'SWSH_Sword_Slash_Impact_V2_Assorted_18'
BLADE = 'SWSH_Swing_3_Large_03'
GUST = 'W_a_P_Spell_Whoosh_19'
EPIC = 'W_a_P_Epic_Whoosh_8'
COCK = 'GUNMech_Heavy_Mech_Cock_03'
COG = 'bz_BC0282_steampunk_mechanical_mechanism_metal_008'
CHAIN = 'bz_BC0282_steampunk_mechanical_gear_chain_element_start_stop_014'
FACTORY = 'MACHInd_Steampunk_Large_Factory_Machine_09'
AIRGUN = 'Potato_Gun_Shot_Without_Canon_MS'
CRACK = 'bz_BC0278_ice_crack_break_078'
SNAP = 'bz_BC0278_ice_crack_break_189'
TILE = 'DESTRCrsh_Smashing_a_ceramics_tile_on_concrete_exterior_Eneas_Mentzel_Debris_Rubble_04'
DOWN = 'DSGNBass_Weapon_Power_Down_04'
RELOAD = 'SCIMech_Sci_Fi_Reload_03_V_02'
ALARM = 'bz_BC0282_steampunk_mechanical_metal_element_alarm_mechanism_001'
BOILER = '23_Industrial_Gas_Boiler_room_room_tone_boiler_near_PAN_C'
THUNDER = 'THUN_InsJ_Thunder_Distant_01_EQ'
GADGET = 'MACHMech_Steampunk_Gadget_Reload_04'

# 때리는 것. 작은 타격은 짧게 끊고, 큰 것은 눌린 땅까지 울린다
hit = [
    [pro(BOOM, .004, .75, 0, hold=.10, fall=34), pro(IRON, .065, None, -5, rate=.94, low=160), deep(-5), pro(SLASH, .1, .25, -17, low=1500)],
    [raw('slam', 3, 0, .75, 0, hold=.09, fall=42, rate=1.08), pro(IRON, .062, None, -4, rate=1.03, low=200), pro(THUD, 0, None, -4)],
    [raw('hit_max', 3, .008, .8, 0, hold=.09, fall=40, rate=1.05), pro(THUD, 0, None, -3, rate=.93), pro(RUST, .07, None, -9, low=250)],
    [pro(BOOM, .004, .75, -1, hold=.12, fall=36, rate=.92), raw('step', 4, .02, .7, -4, low=60, hold=.1, fall=30), deep(-2), pro(IRON, .066, None, -6, rate=.87, low=160)],
    [raw('hit_max', 1, .03, .8, 0, hold=.1, fall=40, rate=1.1), pro(IRON, .064, None, -5, rate=.98, low=180), deep(-2, rate=1.06), pro(ROCKS, 0, .5, -14, at=.05, low=400)],
]
hit_big = [
    [raw('slam', 3, 0, 1.5, 0, hold=.12, fall=30), pro(BOOM, .004, .9, -2, rate=.94), pro(IRON, .064, None, -4, rate=.82, low=130), pro(RUBBLE, .15, .9, -15, at=.10, low=300)],
    [raw('hit_max', 3, .008, 1.5, -1, hold=.09, fall=26), pro(BALL, 0, None, 1, hold=.12, fall=16), pro(IRON, .064, None, -4, rate=.88, low=150), pro(ROCKS, 0, None, -15, at=.12, low=400)],
    [raw('hit_max', 4, .02, 1.4, -1, hold=.1, fall=26, rate=.95), pro(BOOM, .004, .9, -1, rate=.88), deep(-1, rate=.92), pro(IRON, .066, None, -5, rate=.78, low=130)],
    [raw('slam', 4, .13, 1.4, -2, hold=.1, fall=26, rate=1.04), pro(MORTAR, 0, .5, -3, hold=.05, fall=40), deep(1), pro(IRON, .064, None, -4, rate=.85, low=150), pro(RUBBLE, .15, 1, -15, at=.12, low=320)],
]
# 모아치기의 한 방. 0.52초부터 맞기 전에 튄 돌이 되돌아온다. 잔해에 묻히지 않게 돌만 따로 얹고, 그 앞의 잔해는 빨리 잦아들게 한다
STONES = -7
hit_max = [
    [raw('hit_max', 1, .012, 3.2, -1, hold=.12, fall=16), pro(DRONE, 0, 2.2, -4, rate=.9, high=1200, hold=.1, fall=20), deep(2, rate=.9), pro(BOOM, .004, None, -1, rate=.85), pro(IRON, .062, None, -4, rate=.7, low=110), pro(RUIN, .1, None, -13, at=.15, low=250, hold=.12, fall=22), rec('hit_brass_max', 1, 0, .45, -13, low=700), rec('hit_brass_max', 1, .5, None, STONES, at=.5, low=350)],
    [raw('hit_max', 3, .008, 3.2, -1, hold=.12, fall=16), pro(MORTAR, 0, None, -2, rate=.8), pro(DRONE, 0, 2.2, -4, high=700, hold=.1, fall=20), deep(2), pro(IRON, .064, None, -4, rate=.74, low=110), pro(RUIN, .1, None, -13, at=.18, low=250, hold=.12, fall=22), rec('hit_brass_max', 2, 0, .45, -13, low=700), rec('hit_brass_max', 2, .5, None, STONES, at=.5, low=350)],
    [raw('hit_max', 2, .045, 3.2, -3, hold=.12, fall=16), pro(BOOM, .004, None, 1, rate=.8), deep(2, rate=.86), pro(IRON, .064, None, -3, rate=.72, low=110), pro(RUBBLE, .15, None, -13, at=.16, low=250, hold=.12, fall=22), rec('hit_brass_max', 3, 0, .45, -13, low=700), rec('hit_brass_max', 3, .5, None, STONES, at=.5, low=350)],
]
# 휘두르고 0.1초 뒤에 닿으므로 그때 가장 커야 한다
swing = [
    [raw('swing', 2, .17, .6, 0, rate=1.12, hold=.14, fall=36, rise=.03), pro(BLADE, .1, None, -8, rate=.85, rise=.02)],
    [raw('swing', 4, .12, .6, 0, rate=1.05, hold=.15, fall=38, rise=.03), pro(BLADE, .1, None, -9, rate=.92, rise=.02)],
    [raw('swing', 3, .26, .6, 0, rate=1.06, hold=.13, fall=36, rise=.03), pro(BLADE, .1, None, -8, rate=.78, rise=.02)],
    [raw('swing', 2, .15, .6, 0, rate=1.0, hold=.15, fall=36, rise=.03), pro(GUST, .38, None, -8, rise=.02)],
]
swing_big = [
    [raw('swing', 1, .20, .9, 0, rate=1.0, hold=.18, fall=24, rise=.03), pro(GUST, .36, None, -4, rate=.85, rise=.03), raw('swing', 3, .28, .6, -5, rate=.9, hold=.15, fall=30, rise=.03)],
    [raw('swing', 1, .18, .9, 0, rate=.94, hold=.2, fall=24, rise=.03), pro(BLADE, .1, None, -6, rate=.65, rise=.03), raw('swing', 2, .16, .7, -4, rate=.86, hold=.16, fall=30, rise=.03)],
    [raw('swing', 4, .14, .9, 0, rate=.8, hold=.2, fall=24, rise=.03), raw('swing', 1, .2, .8, -2, rate=1.06, hold=.18, fall=26, rise=.03), pro(GUST, .37, None, -6, rate=.78, rise=.03)],
]
step = [
    [raw('step', 1, .095, .7, 0, hold=.07, fall=38), pro(RUST, .07, None, -13, low=300)],
    [raw('step', 2, .03, .7, 0, hold=.07, fall=38), pro(FOOT, .043, None, -5, hold=.08, fall=34)],
    [raw('step', 3, .095, .7, 0, hold=.09, fall=36), deep(-3, fall=20), pro(RUST, .07, None, -12, rate=.88, low=300)],
    [raw('step', 1, .095, .7, 0, hold=.07, fall=38, rate=.92), pro(ROCKS, 0, .4, -17, at=.04, low=500)],
    [raw('step', 2, .03, .7, 0, hold=.07, fall=38, rate=.93), pro(RUST, .07, None, -14, rate=1.08, low=300)],
    [raw('step', 3, .095, .7, 0, hold=.08, fall=36, rate=1.07), pro(FOOT, .043, None, -4, rate=.94, hold=.08, fall=34)],
    [pro(FOOT, .043, None, 0, hold=.1, fall=26), raw('step', 4, .02, .6, -5, low=90, hold=.08, fall=34), pro(ROCKS, 0, .4, -18, at=.05, low=500)],
]
slam = [
    [raw('slam', 1, .17, 2.6, 0, hold=.12, fall=20), pro(MORTAR, 0, .7, -3, hold=.06, fall=30), pro(RUIN, .09, 1.3, -9, fall=8, at=.05, low=180)],
    [raw('slam', 3, 0, 2.6, 0, hold=.12, fall=20), pro(BALL, 0, None, -3), pro(CAVE, 0, 1.4, -11, at=.06, low=250, hold=.2, fall=16)],
    [raw('slam', 4, .13, 2.6, 0, hold=.12, fall=20), pro(THUD, 0, None, -1, rate=.8), pro(RUIN, .09, 1.3, -9, fall=8, at=.07, rate=.9, low=180), pro(TILE, .035, None, -20, low=900)],
    [raw('slam', 2, .23, 2.4, 0, hold=.12, fall=20), pro(MORTAR, 0, .7, -2, rate=.88, hold=.06, fall=30), pro(RUBBLE, .15, 1.3, -9, fall=8, at=.05, low=200)],
]
# 안에서 듣는 충격. 밖에서 난 타격과 갈리게 높은 소리를 덜고 몸이 떠는 소리를 붙인다
hurt = [
    [raw('hurt', 1, .322, 1.1, 0, hold=.12, fall=17), pro(THUD, 0, None, -1), pro(IRON, .064, None, -5, rate=.84, high=2600), pro(GROAN, .3, .5, -11, at=.08, low=250)],
    [raw('hurt', 2, .342, 1.0, 0, hold=.12, fall=17), pro(THUD, 0, None, -1, rate=.9), pro(IRON, .066, None, -4, rate=.78, high=2600), pro(RUST, .1, None, -9, at=.06, low=250)],
    [raw('hurt', 3, .332, 1.2, 0, hold=.12, fall=17), pro(IRON, .065, None, -4, rate=.8, high=2400), pro(THUD, 0, None, -3, rate=.95), pro(GROAN, .45, .5, -14, at=.1, rate=.9, low=250)],
    [raw('hurt', 4, .192, 1.1, 0, hold=.12, fall=17), pro(THUD, 0, None, -4, rate=1.06), pro(IRON, .066, None, -4, rate=.88, high=2600), pro(GROAN, .5, .4, -12, at=.07, low=250)],
]
dash = [
    [raw('dash', 1, 0, 1.3, 0, hold=.12, fall=26), pro(SONIC, 0, 1.2, -5, hold=.08, fall=28)],
    [raw('dash', 2, .30, 1.3, 0, hold=.12, fall=26), pro(SONIC, 0, 1.2, -6, rate=.92, hold=.08, fall=28)],
    [raw('dash', 3, .055, 1.3, 0, hold=.12, fall=26), pro(AIRGUN, .01, .7, -3), pro(SONIC, 0, 1.1, -8, rate=1.08, hold=.08, fall=28)],
    [raw('dash', 4, .205, 1.3, 0, hold=.12, fall=26), pro(SONIC, 0, 1.2, -6, rate=.98, hold=.08, fall=28)],
]
rush = [
    [raw('rush', 3, 0, 2.6, 0, hold=.25, fall=18), pro(SONIC, 0, 2.2, -5, rate=.85, hold=.15, fall=18), pro(DRONE, 0, .8, -5, high=900, hold=.1, fall=26)],
    [raw('rush', 4, 0, 2.6, 0, hold=.25, fall=18), pro(SONIC, 0, 2.2, -4, rate=.8, hold=.15, fall=18)],
    [raw('rush', 1, .28, 2.6, 0, hold=.25, fall=18), pro(SONIC, 0, 2.2, -5, rate=.9, hold=.15, fall=18), pro(MORTAR, 0, .8, -5, rate=.85, hold=.08, fall=26)],
]
leap = [
    [raw('dash', 2, .30, 1, 0, rate=.84, hold=.12, fall=28), pro(AIRGUN, .01, .8, -2, rate=.9), pro(RUBBLE, .15, .8, -14, at=.04, low=250)],
    [raw('dash', 4, .205, 1, 0, rate=.88, hold=.12, fall=28), pro(AIRGUN, 3.0, .8, -2, rate=.86), pro(ROCKS, 0, None, -14, at=.05, low=300)],
    [raw('dash', 1, 0, 1, 0, rate=.82, hold=.12, fall=28), pro(AIRGUN, 6.01, .8, -2, rate=.92), pro(RUBBLE, .2, .8, -15, at=.03, rate=1.1, low=250)],
]
land = [
    [raw('land', 3, .15, 1.2, 0, hold=.1, fall=30), pro(BALL, 0, None, -2, hold=.1, fall=26), pro(RUBBLE, .15, .9, -14, at=.05, low=220)],
    [raw('land', 4, .12, 1.2, -1, hold=.1, fall=30), pro(FOOT, .043, None, 0, rate=.86), pro(ROCKS, 0, None, -15, at=.06, low=300)],
    [raw('step', 1, .095, None, 0, rate=.78, hold=.1, fall=30), pro(BALL, 0, None, -1, rate=.92, hold=.1, fall=26), raw('land', 3, .5, .8, -8, at=.12, low=200, hold=.1, fall=16)],
    [raw('slam', 3, 0, 1.2, 0, rate=1.05, hold=.12, fall=24), pro(FOOT, .043, None, -1, rate=.92), pro(RUBBLE, .15, .9, -15, at=.06, rate=.94, low=220)],
]
skid = [
    [pro(RUBBLE, .15, None, 0, hold=.35, fall=16), pro(GROAN, .075, None, -7, low=150), pro(ROCKS, 0, None, -9, at=.1, low=250)],
    [pro(RUBBLE, .15, None, 0, rate=.9, hold=.35, fall=16), pro(GROAN, .12, None, -6, rate=1.1, low=150), pro(ROCKS, .1, None, -10, at=.14, low=250)],
    [pro(RUBBLE, .18, None, 0, rate=1.08, hold=.35, fall=16), pro(GROAN, .075, None, -8, rate=.9, low=150), pro(ROCKS, .2, None, -9, at=.05, low=250)],
]
# 시간이 느려지는 0.75초 동안 이어진다
evade = [
    [pro(DOWN, .045, 1.1, 0, hold=.4, fall=20), pro(EPIC, .72, None, -8, high=5000), rec('evade', 1, 0, None, -4)],
    [pro(DOWN, .045, 1.1, 0, rate=.93, hold=.4, fall=20), pro(EPIC, .74, None, -8, rate=.9, high=5000), rec('evade', 2, 0, None, -4)],
    [pro(DOWN, .045, 1.1, 0, rate=1.05, hold=.4, fall=20), pro(EPIC, .70, None, -9, rate=1.08, high=5000), rec('evade', 3, 0, None, -4)],
]
evade_big = [
    [pro(DOWN, .045, None, 0, rate=.86, hold=.7, fall=16), pro(EPIC, .72, None, -7, rate=.85, high=5000), rec('evade_brass_big', 1, 0, None, -2)],
    [pro(DOWN, .045, None, 0, rate=.8, hold=.7, fall=16), pro(EPIC, .72, None, -7, rate=.8, high=5000), rec('evade_brass_big', 2, 0, None, -2)],
]
# 0.34초 뒤에 때리므로 첫 0.1초에 알리고 비켜 준다
tell = [
    [pro(GEARS, 0, .4, 0, hold=.14, fall=50), pro(COG, .055, .3, -3, high=6000, hold=.12, fall=40), pro(COCK, .165, .22, -9, high=5000)],
    [raw('tell', 3, .17, .4, 0, hold=.14, fall=50), pro(COG, .055, .3, -4, rate=.9, high=6000, hold=.12, fall=40), pro(FOOT, .043, .3, -4, fall=40)],
    [pro(GEARS, 0, .4, 0, rate=.88, hold=.14, fall=50), pro(CHAIN, 0, .25, -7, high=6000, hold=.1, fall=40), raw('tell', 1, .27, .3, -3, hold=.12, fall=45)],
]
collapse = [
    [raw('collapse', 2, .135, 2.9, 0, hold=1.2, fall=12), pro(STEAM, 0, None, -15, high=6000), pro(RUBBLE, .15, None, -12, at=.42, low=200)],
    [raw('collapse', 3, .23, 2.7, 0, hold=1.1, fall=12), pro(STEAM, 0, None, -15, rate=.88, high=6000), pro(RUIN, .09, None, -12, at=.35, low=200)],
    [raw('collapse', 1, .345, 2.8, 0, hold=1.2, fall=12), pro(GROAN, .075, None, -9, low=120), pro(RUBBLE, .15, None, -13, at=.55, low=200)],
]
# 끝에 톱니 하나가 혼자 돌다 멎는 것은 rec이 지킨다
explode = [
    [raw('explode', 1, .01, 7.5, 0, hold=1.8, fall=5), pro(DRONE, 0, None, -1), pro(CAVE, 0, None, -13, at=.7, low=200, fall=6), rec('explode', 1, 0, None, -17, low=900)],
    [raw('explode', 4, 0, 7.5, 0, hold=1.8, fall=5), pro(DRONE, 0, None, -1, rate=.9), pro(CAVE, .9, None, -13, at=.9, low=200, fall=6), rec('explode', 2, 0, None, -17, low=900)],
]
tear = [
    [raw('tear', 2, .38, 1.3, 0, hold=.45, fall=18), pro(GROAN, .1, None, -4, low=150), pro(IRON, .066, None, -6, rate=.9, low=200)],
    [raw('tear', 3, .13, 1.1, 0, hold=.4, fall=18), pro(GROAN, .1, None, -4, rate=.86, low=150), pro(COG, .055, None, -13, low=600)],
    [raw('tear', 4, 2.0, 1.2, 0, hold=.45, fall=18), pro(IRON, .066, None, -5, rate=1.05, low=200), pro(SHIFT, 0, .8, -9, low=300)],
]
tear_big = [
    [raw('tear', 2, .38, 1.5, 0, rate=.88, hold=.5, fall=14), raw('slam', 3, 0, 1.2, -3, hold=.15, fall=24), pro(GROAN, .1, None, -4, rate=.84, low=130), pro(IRON, .066, None, -5, rate=.78, low=150)],
    [raw('tear', 4, 2.0, 1.4, 0, rate=.9, hold=.5, fall=14), pro(BOOM, .004, None, -3), pro(SHIFT, 0, 1.1, -8, rate=.85, low=250), pro(RUBBLE, .15, None, -14, at=.4, low=300)],
]
cannon = [
    [raw('cannon', 3, .585, 2.2, 0, hold=.2, fall=20), pro(MORTAR, 0, None, -2), pro(DRONE, 0, 1.8, 0, high=500, hold=.12, fall=22), deep(-1), pro(COCK, .1, None, -17, at=.55, high=4000)],
    [raw('cannon', 2, .56, 2.2, -1, hold=.12, fall=22), pro(SHIP, 0, 1.6, 0, hold=.12, fall=18), pro(DRONE, 0, 1.8, -3, rate=.92, high=500, hold=.12, fall=22), deep(-1, rate=.94), pro(COG, .055, None, -18, at=.6, high=4000)],
    [raw('cannon', 1, .63, 2.2, 0, hold=.2, fall=20), pro(MORTAR, 0, None, -2, rate=.86), pro(DRONE, 0, 1.8, -1, rate=1.05, high=500, hold=.12, fall=22), deep(-1, rate=.9), pro(COCK, .1, None, -17, at=.6, rate=.9, high=4000)],
]
blast = [
    [raw('blast', 2, 0, 1.1, 0, hold=.1, fall=30), pro(MORTAR, 0, .6, -5, rate=1.1, hold=.05, fall=30)],
    [raw('blast', 3, 0, 1.1, 0, hold=.1, fall=30), pro(TUBE, 0, .6, -6, hold=.05, fall=30)],
    [raw('blast', 1, .553, 1.1, 0, hold=.1, fall=30), pro(THUD, 0, None, -4)],
    [raw('blast', 4, .445, 1.1, 0, hold=.1, fall=30), pro(MORTAR, 0, .6, -5, hold=.05, fall=30)],
]
blast_big = [
    [raw('blast', 2, 0, 2.4, 0, rate=.88, hold=.12, fall=22), pro(DRONE, 0, 1.4, -2, hold=.12, fall=20), pro(RUBBLE, .15, None, -15, at=.25, low=300)],
    [raw('blast', 3, 0, 2.4, 0, rate=.9, hold=.12, fall=22), pro(MORTAR, 0, None, -1, rate=.85), deep(0, rate=.9), pro(ROCKS, 0, None, -15, at=.3, low=300)],
    [raw('blast', 1, .553, 2.4, 0, rate=.88, hold=.12, fall=22), pro(DRONE, 0, 1.4, -3, rate=.9, hold=.12, fall=20)],
]
# 내 포. 발소리와 음악과 큰 타격이 저음을 채우므로, 압축 증기가 터지는 300~3000Hz의 총성을 앞세우고 저음은 받치기만 한다. s는 증기포 녹음에서 한 발이 터지는 자리다
gun = [[pro(AIRGUN, s, .2, 0, rate=r, low=420, high=4800, hold=.024, fall=80, out=.05), pro(DRONE, 0, .07, -4, rate=r, low=900, high=6500, hold=.01, fall=260), pro(TUBE, 0, .2, -10, rate=r * 1.1, low=75, hold=.025, fall=95, out=.04), pro(MECHGUN, .058, .18, -8, rate=r, low=250, high=5000, hold=.03, fall=80)] for s, r in ((3.004, 1.1), (6.007, 1.04), (12, 1.12), (.007, 1.06), (9, 1.15), (6.007, 1.17))]
gun_big = [[pro(AIRGUN, s, .7, 0, rate=r, low=220, high=4200, hold=.05, fall=38), pro(DRONE, 0, .2, -3, rate=r, low=700, high=6500, hold=.02, fall=110), pro(TUBE, 0, .7, -4, rate=r * 1.1, low=50, hold=.06, fall=36), pro(MECHGUN, .058, None, -5, rate=r, high=5000, hold=.08, fall=30)] for s, r in ((3.004, .84), (12, .8), (6.007, .88))]
# 내 포보다 어둡고 둔하다. 쇠문이 닫히는 소리가 뒤를 문다
volley = [[pro(MECHGUN, .058, .4, 0, rate=r, low=65, high=2200, hold=.05, fall=48), pro(THUD, 0, .25, -4, rate=r, high=1800), pro(COG, .055, .14, -14, at=.07, rate=r, high=3500)] for r in (.84, .78, .9, .81, .87)]
missile = [[pro(TUBE, 0, .5, 0, rate=r, low=90, hold=.05, fall=34), raw('dash', d, s, .5, -4, rate=1.25 * r, low=250, hold=.12, fall=30), pro(COG, .055, .1, -14, rate=1.2)] for r, d, s in ((1.25, 1, 0), (1.32, 3, .055), (1.2, 4, .205), (1.28, 2, .30))]
ping = [
    [pro(THUD, 0, .22, 0, rate=1.15, fall=50), pro(IRON, .1, .2, -5, rate=1.2, low=250, fall=45)],
    [pro(THUD, 0, .22, 0, rate=1.25, fall=50), pro(IRON, .066, .2, -6, rate=1.32, low=300, fall=45)],
    [pro(RUST, .07, .22, 0, rate=1.2, low=90, fall=40), pro(THUD, 0, .2, -3, rate=1.3, fall=50)],
    [raw('step', 4, .02, .24, 0, rate=1.25, low=80, fall=40), pro(IRON, .1, .18, -7, rate=1.1, low=250, fall=45)],
    [pro(THUD, 0, .22, 0, rate=1.08, fall=50), pro(COG, .055, .12, -10, high=4500)],
    [raw('step', 2, .03, .22, 0, rate=1.35, low=70, fall=45), pro(IRON, .066, .2, -7, rate=1.45, low=300, fall=45)],
]
ready = [
    [pro(RELOAD, .05, .3, -3, high=6000, hold=.1, fall=30), pro(COCK, .19, .5, 0, high=7000), pro(FOOT, .043, .4, -5, at=.02, fall=20)],
    [pro(RELOAD, .05, .3, -3, rate=.93, high=6000, hold=.1, fall=30), pro(COCK, .19, .5, 0, rate=.92, high=7000), pro(FOOT, .043, .4, -5, at=.02, rate=.92, fall=20)],
]
flash = [
    [pro(SLASH, .08, None, 0), raw('swing', 1, .19, .9, -1, hold=.2, fall=22, rise=.02), pro(SONIC, 0, 1.2, -7, low=150, hold=.1, fall=20)],
    [pro(SLASH, .08, None, 0, rate=.9), raw('swing', 1, .19, .9, -1, rate=.92, hold=.2, fall=22, rise=.02), pro(SONIC, 0, 1.2, -7, rate=.9, low=150, hold=.1, fall=20)],
    [pro(SLASH, .08, None, 0, rate=.95), raw('swing', 4, .12, .9, -1, rate=.85, hold=.2, fall=22, rise=.02), pro(EPIC, .72, None, -9, high=6000)],
]
lunge = [
    [raw('dash', 4, .205, .7, 0, rate=1.05, hold=.12, fall=30), pro(COG, .055, .3, -10, high=5000)],
    [raw('dash', 2, .30, .7, 0, rate=1.1, hold=.12, fall=30), pro(CHAIN, 0, .25, -11, high=5000)],
    [raw('dash', 1, 0, .7, 0, rate=1.08, hold=.12, fall=30), pro(COG, .055, .3, -10, rate=.9, high=5000)],
]
lunge_big = [
    [raw('dash', 4, .205, 1.3, 0, rate=.74, hold=.3, fall=18), pro(GEARS, 0, .9, -3, rate=.9, hold=.3, fall=22), pro(FOOT, .043, None, -4, rate=.8)],
    [raw('dash', 2, .30, 1.3, 0, rate=.76, hold=.3, fall=18), pro(GEARS, 0, .9, -3, rate=.82, hold=.3, fall=22), pro(FOOT, .043, None, -4, rate=.85)],
    [raw('rush', 3, 0, 1.3, 0, rate=.95, hold=.25, fall=22), pro(GEARS, 0, .9, -4, rate=.86, hold=.3, fall=22), pro(BALL, 0, None, -5)],
]
parry = [
    [pro(EPIC, .74, None, 0, high=6500), pro(BLADE, .11, None, -3, rate=.9), rec('parry', 1, 0, None, -8), raw('dash', 1, 0, .7, -2, rate=1, high=1500, hold=.12, fall=30), pro(FOOT, .043, None, -3, rate=1, fall=20)],
    [pro(EPIC, .74, None, 0, rate=1.1, high=6500), pro(BLADE, .11, None, -3), rec('parry', 2, 0, None, -8), raw('dash', 2, 0.3, .7, -2, rate=1.1, high=1500, hold=.12, fall=30), pro(FOOT, .043, None, -3, rate=1.1, fall=20)],
    [pro(EPIC, .74, None, 0, rate=.92, high=6500), pro(BLADE, .11, None, -3, rate=.8), rec('parry', 3, 0, None, -8), raw('dash', 3, 0.055, .7, -2, rate=0.92, high=1500, hold=.12, fall=30), pro(FOOT, .043, None, -3, rate=0.92, fall=20)],
]
crescent = [
    [raw('swing', 3, .26, .8, 0, rate=.95, hold=.2, fall=26, rise=.01), pro(EPIC, .70, None, -5, rate=.85, high=6000), rec('crescent', 1, 0, None, -6, low=150)],
    [raw('swing', 2, .17, .8, 0, rate=.85, hold=.2, fall=26, rise=.01), pro(EPIC, .70, None, -5, rate=.78, high=6000), rec('crescent', 2, 0, None, -6, low=150)],
    [raw('swing', 4, .13, .8, 0, rate=.9, hold=.2, fall=26, rise=.01), pro(EPIC, .70, None, -5, rate=.92, high=6000), rec('crescent', 3, 0, None, -6, low=150)],
]
wave = [
    [raw('slam', 1, .3, 1.8, 0, rate=1.1, hold=.5, fall=16), pro(CAVE, 0, 1.7, -2, low=120, hold=.6, fall=14), rec('wave', 1, 0, None, -6)],
    [raw('slam', 4, .2, 1.8, 0, rate=1.05, hold=.5, fall=16), pro(CAVE, 2.4, 1.6, -2, low=120, hold=.6, fall=14), rec('wave', 2, 0, None, -6)],
    [raw('slam', 2, .3, 1.8, 0, rate=1.1, hold=.5, fall=16), pro(RUIN, .09, None, -5, low=120), deep(0, rate=.8), rec('wave', 3, 0, None, -6)],
]
draw = [
    [pro(CHAIN, .1, .55, 0, high=6000), rec('draw', 1, 0, None, -2), pro(COCK, .19, .35, -3, at=.42, high=5000), pro(GEARS, 0, .5, -6, fall=14)],
    [pro(CHAIN, .1, .55, 0, rate=.92, high=6000), rec('draw', 2, 0, None, -2), pro(COCK, .19, .35, -3, at=.42, rate=.9, high=5000), pro(GEARS, 0, .5, -6, rate=.9, fall=14)],
]
heave = [
    [pro(GEARS, 0, .75, 0, rate=.85), pro(GROAN, .1, .6, -5, rate=.8, low=100), rec('heave', 1, 0, None, -3), raw('tell', 3, .17, .4, -5, at=.45, hold=.1, fall=30)],
    [pro(GEARS, 0, .75, 0, rate=.78), pro(GROAN, .1, .6, -5, rate=.74, low=100), rec('heave', 2, 0, None, -3), raw('tell', 3, .17, .4, -5, at=.45, rate=.9, hold=.1, fall=30)],
]
# 눈금이 촘촘해지다 1.4초에 화로가 열린다
ignite = [
    [rec('ignite', 1, 0, None, -4), pro(SHIFT, 0, 1.45, -6, rate=.9, low=120), raw('rush', 4, 0, 2.6, 0, at=1.4, hold=.6, fall=11), pro(DRONE, 0, None, -2, at=1.4)],
    [rec('ignite', 2, 0, None, -4), pro(SHIFT, 0, 1.45, -6, rate=.84, low=120), raw('rush', 3, 0, 2.6, 0, at=1.4, hold=.6, fall=11), pro(DRONE, 0, None, -2, at=1.4, rate=.9)],
]
# 몸통이 1.35초에 내려앉는다
fall = [
    [rec('fall', 1, 0, None, -4), raw('collapse', 4, .11, 1.3, -6, hold=.5, fall=12), raw('slam', 2, .23, 2.3, 0, at=1.33, hold=.4, fall=11), pro(RUIN, .09, None, -9, at=1.38, low=180)],
    [rec('fall', 2, 0, None, -4), raw('collapse', 1, .345, 1.2, -6, hold=.5, fall=12), raw('slam', 1, .17, 2.3, 0, at=1.33, hold=.4, fall=11), pro(RUBBLE, .15, None, -9, at=1.38, low=180)],
]
wreck = [
    [raw('blast', 2, 0, 1.2, 0, hold=.12, fall=24), pro(IRON, .066, None, -2, rate=.85, low=130), pro(RUBBLE, .15, None, -10, at=.1, low=250), rec('wreck', 1, 0, None, -8, low=400), deep(-1, rate=1)],
    [raw('blast', 4, .445, 1.2, 0, hold=.12, fall=24), pro(IRON, .066, None, -2, rate=.94, low=130), pro(ROCKS, 0, None, -9, at=.12, low=250), rec('wreck', 2, 0, None, -8, low=400), deep(-1, rate=0.92)],
    [raw('blast', 3, 0, 1.2, 0, hold=.12, fall=24), pro(RUST, .07, None, -2, rate=.8), pro(RUBBLE, .15, None, -10, at=.1, rate=1.1, low=250), rec('wreck', 3, 0, None, -8, low=400), deep(-1, rate=1.08)],
    [raw('hit_max', 4, .02, 1.2, 0, hold=.12, fall=24), pro(IRON, .066, None, -3, low=130), pro(ROCKS, 0, None, -9, at=.1, rate=.9, low=250), rec('wreck', 4, 0, None, -8, low=400), deep(-1, rate=0.96)],
]
# 문짝이 1.72초에 끝에 닿는다
gate = [
    [rec('gate', 1, 0, None, -3), pro(SHIFT, 0, 1.75, -4, rate=.8, low=60), pro(COCK, .1, None, -6, high=4000), raw('slam', 3, 0, 1.8, 1, at=1.7, hold=.25, fall=14), pro(IRON, .066, None, -4, at=1.7, rate=.7, low=100)],
    [rec('gate', 2, 0, None, -3), pro(SHIFT, 0, 1.75, -4, rate=.74, low=60), pro(COCK, .1, None, -6, rate=.9, high=4000), raw('slam', 4, .13, 1.8, 1, at=1.7, hold=.25, fall=14), pro(IRON, .066, None, -4, at=1.7, rate=.76, low=100)],
]
seam = [
    [pro(COCK, .1, None, 0, high=6000), rec('seam', 1, 0, None, -2), pro(STEAM, 0, .8, -14, at=.18, high=5000), pro(FOOT, .043, .4, -4, fall=22)],
    [pro(COCK, .1, None, 0, rate=.9, high=6000), rec('seam', 2, 0, None, -2), pro(STEAM, 0, .8, -14, at=.18, rate=.85, high=5000), pro(FOOT, .043, .4, -4, rate=.9, fall=22)],
]
crack = [
    [pro(CRACK, 0, None, -2, rate=.8), pro(GROAN, .1, .5, 0, rate=.92, low=110), pro(IRON, .066, None, -3, rate=.9), pro(THUD, 0, None, -2)],
    [pro(SNAP, 0, .5, -4, rate=.8, high=6000), pro(GROAN, .1, .5, 0, rate=1.05, low=110), pro(IRON, .066, None, -3, rate=1.02), pro(THUD, 0, None, -2, rate=.9)],
    [pro(CRACK, .1, None, -2, rate=.7), pro(GROAN, .2, .5, 0, rate=.98, low=110), pro(RUST, .07, None, -2, rate=.85), pro(THUD, 0, None, -2, rate=1.05)],
]
graft = [
    [raw('slam', 3, 0, 1.5, 0, hold=.15, fall=20), pro(IRON, .066, None, -3, rate=.75, low=120), rec('graft', 1, 0, None, -4), pro(COCK, .19, None, -7, at=.42, rate=.85, high=5000)],
    [raw('hit_max', 3, .008, 1.5, 0, hold=.15, fall=20), pro(IRON, .066, None, -3, rate=.8, low=120), rec('graft', 2, 0, None, -4), pro(COCK, .19, None, -7, at=.42, rate=.8, high=5000)],
]
falter = [
    [raw('hurt', 3, .332, 1.3, 0, hold=.3, fall=14), pro(DOWN, .045, None, -4, rate=.85, hold=.4, fall=16), rec('falter', 1, 0, None, -4)],
    [raw('hurt', 1, .322, 1.3, 0, hold=.3, fall=14), pro(DOWN, .045, None, -4, rate=.8, hold=.4, fall=16), rec('falter', 2, 0, None, -4)],
]
# 무릎이 1.5초에 닿는다
down = [
    [rec('down', 1, 0, None, -3), pro(DOWN, .045, None, -4, rate=.7), raw('slam', 1, .17, 2.4, 0, at=1.5, hold=.4, fall=11), pro(RUBBLE, .15, None, -11, at=1.55, low=200)],
    [rec('down', 2, 0, None, -3), pro(DOWN, .045, None, -4, rate=.66), raw('slam', 2, .23, 2.4, 0, at=1.5, hold=.4, fall=11), pro(RUIN, .09, None, -11, at=1.55, low=200)],
]
brace = [
    [pro(FOOT, .043, None, 0, rate=.9, fall=14), pro(COCK, .19, None, -2, high=6000), pro(GEARS, 0, .4, -6, fall=26)],
    [pro(FOOT, .043, None, 0, rate=.82, fall=14), pro(COCK, .19, None, -2, rate=.9, high=6000), pro(GEARS, 0, .4, -6, rate=.9, fall=26)],
]
load_ = [
    [pro(COCK, .19, .4, 0, high=6000), pro(THUD, 0, .25, -2)],
    [pro(GADGET, .5, .4, -3, high=6000), pro(COG, .055, .3, 0, high=6000), pro(THUD, 0, .25, -3, rate=.9)],
    [pro(COCK, .19, .4, 0, rate=1.12, high=6000), pro(RUST, .07, .25, -3)],
]
drop = [
    [pro(BALL, 0, None, 0, fall=8), rec('drop_crash', 1, 0, None, -2), pro(ROCKS, 0, None, -12, at=.08, low=300)],
    [pro(BALL, 0, None, 0, rate=1.1, fall=8), rec('drop_crash', 2, 0, None, -2), pro(RUBBLE, .2, .8, -13, at=.08, low=300)],
    [pro(FOOT, .043, None, 0, rate=.85), rec('drop_crash', 3, 0, None, -1), pro(ROCKS, .1, None, -12, at=.06, low=300)],
]
drop_big = [
    [raw('step', 1, .095, None, 0, rate=.75), rec('drop_crash_big', 1, 0, None, -1), pro(IRON, .066, None, -6, rate=.7, low=120), rec('drop_brass_big', 1, 0, None, -5)],
    [pro(BALL, 0, None, 0, rate=.88), rec('drop_crash_big', 2, 0, None, -1), pro(IRON, .066, None, -6, rate=.76, low=120), rec('drop_brass_big', 2, 0, None, -5)],
]
mount = [
    [rec('mount_wrench', 1, 0, None, 0), pro(THUD, 0, None, -1), pro(COCK, .19, None, -7, at=.3, high=5000)],
    [rec('mount_wrench', 2, 0, None, 0), pro(THUD, 0, None, -1, rate=.9), pro(COCK, .19, None, -7, at=.3, rate=.9, high=5000)],
    [rec('mount_wrench', 3, 0, None, 0), pro(RUST, .07, None, -1, rate=.85), pro(COCK, .19, None, -7, at=.3, rate=1.06, high=5000)],
]
refit = [
    [pro(IRON, .066, None, 0, rate=.9), pro(THUD, 0, None, -1), rec('refit', 1, 0, None, -2)],
    [pro(IRON, .066, None, 0, rate=.98), pro(THUD, 0, None, -1, rate=.9), rec('refit', 2, 0, None, -2)],
]
shard = [
    [pro(ROCKS, 0, .35, 0, rate=1.1, low=90, fall=22), pro(IRON, .1, .25, -4, rate=1.4, low=300, fall=30)],
    [pro(RUST, .07, .3, 0, rate=1.25, fall=26), pro(TILE, .035, .3, -13, low=700)],
    [pro(ROCKS, .19, .4, 0, rate=.95, low=90, fall=20), pro(IRON, .066, .25, -5, rate=1.6, low=350, fall=30)],
    [pro(THUD, 0, .3, 0, rate=1.4, fall=24), pro(IRON, .1, .25, -3, rate=1.25, low=300, fall=30)],
]
toll = [
    [rec('toll', 1, 0, None, 0), pro(GEARS, 0, .7, -5, rate=.8), raw('step', 1, .095, None, 0, at=.38, rate=.7), pro(IRON, .066, None, -9, at=.38, rate=.6, low=90)],
    [rec('toll', 2, 0, None, 0), pro(GEARS, 0, .7, -5, rate=.74), raw('step', 1, .095, None, 0, at=.38, rate=.66), pro(IRON, .066, None, -9, at=.38, rate=.64, low=90)],
]

# 잠깐 나는 작은 기계음
empty = [[pro(COCK, .19, .1, 0, rate=r, high=1800, fall=60), pro(THUD, 0, .1, -3, rate=1.2 * r, high=700, fall=40)] for r in (.8, .74, .86)]
lock = [[pro(COG, .055, .12, 0, rate=r, high=2600, fall=40), pro(COCK, .19, .16, -4, at=.07, rate=r, high=2600, fall=40), pro(THUD, 0, .15, -5, at=.07, high=600, fall=30)] for r in (.9, .84)]
tick = [[pro(COG, .055, .06, 0, rate=r, high=2000, fall=70, out=.03), pro(THUD, 0, .07, -3, rate=1.35 * r, high=900, fall=50, out=.03)] for r in (.9, .84, .96, .87)]
seat = [[pro(COCK, .19, .2, 0, rate=r, high=2600, hold=.04, fall=50), pro(THUD, 0, .22, 0, rate=r, fall=34), pro(FOOT, .043, .2, -3, rate=1.1 * r, fall=40)] for r in (.85, .8, .9)]
alert = [[pro(ALARM, .05, .55, 0, rate=r, high=4500, hold=.35, fall=40), *(pro(THUD, 0, .22, -1, at=at, rate=.85 * r, fall=30) for at in (0, .17, .34))] for r in (.72, .68)]
repair = [
    [rec('repair', 1, 0, None, -5, high=6000), pro(GEARS, 0, .9, -1, at=.08, rate=.95, fall=8), pro(GADGET, 0, .8, -9, high=5000), pro(STEAM, 0, .9, -13, at=.3, high=5000), pro(COCK, .19, .35, -4, at=.62, rate=.85, high=5000), pro(THUD, 0, None, -2, at=.62)],
]
# 어디서 났는지 모를 만큼 멀리 있는 것
sigh = [
    [rec('sigh', 1), pro(THUNDER, 1.1, 3.4, -4, rise=.5, high=300, hold=1.6, fall=9, out=.8), raw('tear', 3, .13, 2.6, -6, rate=.42, rise=.3, high=420, hold=1, fall=12, out=.6)],
    [rec('sigh', 2), pro(THUNDER, 7, 3.6, -4, rise=.6, high=300, hold=1.6, fall=9, out=.8), raw('collapse', 2, .4, 3, -5, rate=.5, rise=.4, high=380, hold=1, fall=10, out=.7)],
]

# 도시 어딘가의 기계. 문, 사슬, 증기가 번갈아 난다. 높은 소리는 먼 길에서 닳아 없다
far = [
    *([raw('far_door', n, 0, 5, 0, high=1800, fall=2), pro(THUNDER, 1.1, 3, -12, rise=.4, high=300, fall=9, out=.8)] for n in (1, 3, 4)),
    [raw('far_chain', 1, 1.2, 5.5, 0, high=1800), pro(CHAIN, 0, 1.6, -11, at=1.1, high=1100, rise=.1, out=.5)],
    [raw('far_chain', 4, .6, 7, 0, high=1800, out=.8)],
    [raw('far_vent', 2, .1, 5, 0, high=1900, out=.8), raw('far_door', 2, 0, 3, -8, at=.05, rate=.8, high=700)],
    [raw('far_vent', 1, .3, 5, 0, high=1700, rate=.9, out=.8), pro(COG, .055, .3, -8, rate=.6, high=1200, fall=30)],
]
# 맞지 않고 곁을 스쳐 가는 포탄. 가장 가까운 순간이 0.1초쯤에 오게 앞을 자른다
whiz = [
    [raw('whiz', 1, .36, .8, 0, rise=.05, hold=.12, fall=26), pro(GUST, .1, .5, -12, at=.02, low=300, high=3500, rise=.05, fall=20)],
    [raw('whiz', 2, .3, .8, 0, rise=.05, hold=.12, fall=26)],
    [raw('whiz', 3, .14, .8, 0, rise=.05, hold=.12, fall=26), pro(EPIC, .3, .5, -10, low=200, high=3000, rise=.08, fall=22)],
    [raw('whiz', 4, .36, .8, 0, rise=.05, hold=.12, fall=26), pro(BLADE, .02, .5, -9, low=200, high=3000, rise=.05, fall=22)],
]
# 등의 관이 부풀다 끊긴다. 바로 뒤에 분사가 터진다
spool = [
    [raw('spool', 2, .09, .28, 0, high=4500, rise=.03, out=.07), pro(GEARS, 0, .3, -6, rate=1.1, high=3500, rise=.05)],
    [raw('spool', 3, .16, .28, 0, high=4500, rise=.03, out=.07), pro(GEARS, .2, .3, -6, rate=1.2, high=3500, rise=.05)],
]
# 유물이 쥔 몸을 태운다. 지져지는 쇠 밑에서 몸통이 한 번 운다
sear = [
    [raw('sear', 2, .3, 1.5, 0, high=6000, rise=.01, fall=9, out=.3), pro(THUD, 0, None, -3), pro(GROAN, .1, .9, -10, at=.05, high=2500, fall=14)],
    [raw('sear', 4, 0, 1.4, 0, high=5500, rate=.9, fall=6, out=.3), raw('sear', 1, .34, .6, -4, fall=16), pro(GROAN, .1, .9, -10, at=.05, rate=.9, high=2500, fall=14)],
]
# 상대의 톱니가 내 버릇에 맞춰 다시 물린다
heed = [
    [raw('heed', 3, 1.02, 1.1, 0, high=4500, hold=.5, fall=14, out=.2), pro(COCK, .19, .3, -5, at=.29, rate=.8, high=3500, fall=30)],
    [raw('heed', 1, 1.2, 1.2, 0, high=4500, hold=.5, fall=14, out=.2), pro(COG, .055, .2, -5, at=.34, rate=.75, high=3000, fall=30)],
]

# 부딪는 첫 순간이 앞서야 하는 것: 0.1초 뒤부터 줄이는 폭(dB). 큰 녹음은 저음이 0.3초쯤에야 부풀어, 그대로 두면 늦게 맞은 것처럼 들린다
PUNCH = {
    'hit': 2, 'hit_big': 5, 'hit_max': 5, 'slam': 4, 'land': 5, 'cannon': 4, 'step': 2, 'wreck': 4, 'drop': 3, 'drop_big': 4, 'graft': 3, 'blast': 1, 'blast_big': 4, 'explode': 2,
    'dash': 2, 'rush': 2, 'leap': 2, 'lunge': 1, 'lunge_big': 2, 'crack': 1,
}

# 누르고 있는 동안 이어지는 소리: (겹칠 것, 되돌아가는 자리, 되풀이하는 길이, 이미 그 길이로 되풀이되어 이음매 없이 얹을 것).
# 되돌아가는 자리는 src/audio/beds.ts와 같아야 한다
BEDS = {
    'jet': ([raw('rush', 1, 2, 5.4, 0, rise=.1), raw('rush', 2, 2, 5.4, -3, rise=.1, low=120), pro(BOILER, 5, 5.4, -7, rise=.1, low=250, high=6000), rec('jet', 1, 0, 5.4, -5, again=.4)], .4, 4.6, []),
    'charge': ([rec('charge', 1, 0, 6, 0, again=.7, low=120), Cut('org/charge_rev_01', 0, 6, 0, high=1400, again=2.1), raw('rush', 3, .5, 6, -3, rise=.7, high=500)], 2.1, 3.5, []),
    'bore': ([rec('bore', 1, 0, 3.4, 0, again=.7), pro(FACTORY, 5.15, 3.4, -2, rise=.15, high=3500), raw('tear', 1, .1, 1.2, -7, rate=.8, rise=.1, low=120, fall=10)], .7, 2.3, []),
    'hum': ([pro(FACTORY, .6, 8.1, 0, rate=.8, high=700), raw('rush', 1, 3, 5.5, -9, rate=.65, high=160)], 0, 7.68, [rec('hum', 1, 0, 7.68, -2, out=.001, rise=.001)]),
    # 상대의 몸. 묵언은 무겁게 갈리는 화로이고 잔광은 가볍고 빠르게 도는 태엽이다. 작은 스피커에서도 들리게 가운데 소리를 섞는다
    'moan': ([raw('moan', 1, 0, 9.3, 0, high=1500), raw('moan', 4, 0, 9.3, -3, high=1500), pro(FACTORY, 1, 9.3, -5, rate=.62, low=140, high=1600, rise=.2), pro(RUST, .1, 9.3, -11, rate=.7, low=200, high=2200, again=.1)], .3, 8.6, []),
    'whir': ([raw('whir', 2, 0, 9.3, 0, high=3200), raw('whir', 1, 0, 9.3, -6, low=300, high=2600, rate=.85, again=.1), pro(FACTORY, 3, 9.3, -3, rate=1.25, low=160, high=2600, rise=.2, again=.5), rec('hum', 1, 0, 9.3, -9, rate=1.5, low=200, high=3000, again=0)], .3, 8.6, []),
}

# 자리 이름: (변형들, 음질, 한 귀짜리인가). 잦고 짧은 것은 한 귀로 담아 내려받는 양을 줄인다
SOUNDS = {
    'hit': (hit, 5, False), 'hit_big': (hit_big, 5, False), 'hit_max': (hit_max, 5, False), 'swing': (swing, 4, False), 'swing_big': (swing_big, 4, False),
    'step': (step, 4, True), 'slam': (slam, 5, False), 'hurt': (hurt, 4, False), 'dash': (dash, 4, False), 'rush': (rush, 4, False), 'leap': (leap, 4, False), 'land': (land, 4, False),
    'skid': (skid, 4, False), 'evade': (evade, 4, False), 'evade_big': (evade_big, 4, False), 'tell': (tell, 5, True), 'collapse': (collapse, 4, False), 'explode': (explode, 5, False),
    'tear': (tear, 5, False), 'tear_big': (tear_big, 5, False), 'cannon': (cannon, 5, False), 'blast': (blast, 4, False), 'blast_big': (blast_big, 4, False),
    'gun': (gun, 4, True), 'gun_big': (gun_big, 4, True), 'volley': (volley, 4, True), 'missile': (missile, 4, True), 'ping': (ping, 4, True), 'ready': (ready, 5, False), 'flash': (flash, 5, False),
    'lunge': (lunge, 4, False), 'lunge_big': (lunge_big, 4, False), 'parry': (parry, 4, False), 'crescent': (crescent, 4, False), 'wave': (wave, 4, False), 'draw': (draw, 4, True), 'heave': (heave, 4, False),
    'ignite': (ignite, 4, False), 'fall': (fall, 5, False), 'wreck': (wreck, 4, False), 'gate': (gate, 4, False), 'seam': (seam, 4, True), 'crack': (crack, 4, False), 'graft': (graft, 5, False),
    'falter': (falter, 4, False), 'down': (down, 4, False), 'brace': (brace, 4, True), 'load': (load_, 4, True), 'drop': (drop, 4, False), 'drop_big': (drop_big, 4, False), 'mount': (mount, 5, False),
    'empty': (empty, 4, True), 'lock': (lock, 4, True), 'tick': (tick, 4, True), 'seat': (seat, 4, True), 'alert': (alert, 4, True), 'repair': (repair, 4, False), 'sigh': (sigh, 3, False),
    'refit': (refit, 4, False), 'shard': (shard, 4, True), 'toll': (toll, 4, False),
    'far': (far, 3, False), 'whiz': (whiz, 4, False), 'spool': (spool, 4, False), 'sear': (sear, 4, False), 'heed': (heed, 4, True),
}
