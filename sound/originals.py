"""전문가가 완성한 효과음을 게임에 넣는다. 자르고 형식만 바꾸며, 음색은 건드리지 않는다.

소리는 Sonniss의 무료 묶음 GDC 2021-2023의 2번 압축 파일에 들어 있다(https://sonniss.com/gameaudiogdc, 3.01GB).
이용 약관(https://sonniss.com/gdc-bundle-license)은 게임에 넣는 것은 허락하지만 소리 파일을 따로 공개하는 것은 막는다.
그래서 만든 파일은 git에 올리지 않는다.
"""
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path

GAME = Path(__file__).resolve().parent.parent / 'src/audio/originals'
BUNDLE = Path.home() / 'Downloads/Sonniss.com-GDC2023-GameAudioBundle2of14.zip'

BLUEZONE = 'BluezoneCorp - '
DUMAIS = 'David Dumais Audio - Melee Weapons Sound Effects Pack 1/SWSH_'
CB = 'CB Sound Design - Whoosh And Push/W_a_P_'
WEAPON = 'David Dumais Audio - Sci-Fi Weapons Pack 1/'
UNIMOG = 'Dramatic Cat - Mercedes-Benz Unimog - 437. U2450 4x4/VEHTruck_Unimog ONBOARD '

# 이름: (파일, [(시작, 길이, 끝에서 줄이는 시간)]). 단위는 초이고, 길이가 None이면 끝까지 쓴다. 자리가 여럿이면 변형이 되고,
# 넷째 값은 변형끼리 크기를 고르게 하는 dB다.
# 완성된 소리에는 터지기 전에 0.05~0.1초의 예비 소리가 붙어 있다. 그대로 틀면 칼이 닿고 나서 늦게 들리므로 터지기 직전에서 시작한다
CUTS = {
    'hit_robot': (BLUEZONE + 'Demolisher - Robot/Bluezone_BC0290_demolisher_metal_impact_002.wav', [(0.065, None, 0)]),
    'hit_slash': (DUMAIS + 'Sword Slash Impact V2 Assorted 18_DDUMAIS_NONE.wav', [(0.1, None, 0)]),
    'hit_scifi': (CB + 'Sci_Fi_Hit_3.wav', [(0.008, None, 0)]),
    'step_rusty': (BLUEZONE + 'Demolisher - Robot/Bluezone_BC0290_demolisher_robot_mechanical_footsteps_rusty_creak_005.wav', [(0.07, None, 0)]),
    'step_giant': (BLUEZONE + 'Soundwave - Robot/Bluezone_BC0284_soundwave_robot_footsteps_001.wav', [(0.043, None, 0)]),
    # 휘두르는 소리는 0.1초쯤에 가장 커야 칼이 닿는 때와 맞는다
    'swing_blade': (DUMAIS + 'Swing 3 Large 03_DDUMAIS_NONE.wav', [(0.11, None, 0)]),
    'swing_gust': (CB + 'Spell_Whoosh_19.wav', [(0.38, None, 0)]),
    # 원본은 7초 동안 이어진다. 한 번 튀어 나갈 만큼만 쓴다
    'dash_boom': (BLUEZONE + 'Combat Drone/Bluezone_BC0288_combat_drone_jet_texture_sonic_boom_002.wav', [(0, 1.3, 0.8)]),
    'dash_blast': ('Dramatic Cat - Potato Gun – Pipe-based Cannon/Potato Gun Shot Apples Heavy Blast AB.wav', [(0.0, 1.0, 0.3, 1), (3.0, 1.0, 0.3, 3.4), (5.33, 1.0, 0.3, 0.3), (8.0, 1.0, 0.3, 1.1)]),
    'dash_launch': (BLUEZONE + 'Detonation - Explosion/Bluezone_BC0277_weapon_smoke_grenade_launcher_003.wav', [(0, 1.1, 0.3)]),

    'ready_cock': (WEAPON + 'GUNMech_Heavy Mech Cock 03_DDUMAIS_NONE.wav', [(0.15, None, 0)]),
    'ready_reload': (WEAPON + 'SCIMech_Sci-Fi Reload 03 V 02_DDUMAIS_NONE.wav', [(0.05, None, 0)]),
    'ready_sheath': (DUMAIS.replace('SWSH_', 'METLFric_') + 'Designed Metal Sword Sheath 04_DDUMAIS_NONE.wav', [(0.015, None, 0)]),
    'flash_slash': (DUMAIS + 'Sword Slash Impact V2 Assorted 18_DDUMAIS_NONE.wav', [(0.08, None, 0)]),
    'flash_beam': (BLUEZONE + 'Soundwave - Robot/Bluezone_BC0284_soundwave_weapon_scifi_shot_007_02.wav', [(0, None, 0)]),
    'flash_cannon': (WEAPON + 'SCIWeap_Heavyweapon12 Shot 04_DDUMAIS_NONE.wav', [(0.045, None, 0)]),
    'skid_metal': (BLUEZONE + 'Soundwave - Robot/Bluezone_BC0284_soundwave_robot_metal_texture_011.wav', [(0.075, None, 0)]),
    'skid_rubble': (BLUEZONE + 'Demolisher - Robot/Bluezone_BC0290_demolisher_debris_rubble_texture_004.wav', [(0.15, None, 0)]),
    'skid_rocks': (BLUEZONE + 'Annihilation - Mech/Bluezone_BC0287_annihilation_debris_falling_rock_001.wav', [(0, None, 0)]),
    'evade_down': (WEAPON + 'DSGNBass_Weapon Power Down 04_DDUMAIS_NONE.wav', [(0.045, None, 0)]),
    # 한 파일에 비슷한 소리가 여덟 번 들어 있다
    'evade_surge': ('Justsoundeffects - Futuristic Interface/UIMvmt_Resonant Electric Whoosh 01_JSE_FI.wav', [(t, 2.0, 0.8) for t in (0.2, 5.2, 11.2, 15.95, 21.95, 26.7, 31.95, 36.7)]),
    'evade_rush': (CB + 'Epic_Whoosh_8.wav', [(0.72, None, 0)]),
    'hurt_crush': (BLUEZONE + 'Invader - Alien Creature/Bluezone_BC0286_invader_debris_impact_011.wav', [(0, None, 0)]),
    'hurt_metal': (BLUEZONE + 'Demolisher - Robot/Bluezone_BC0290_demolisher_metal_impact_002.wav', [(0.065, None, 0)]),
    'hurt_blast': (BLUEZONE + 'Detonation - Explosion/Bluezone_BC0277_explosion_mortar_002_01.wav', [(0, None, 0)]),
    # 예고는 뒤따르는 휘두르기를 가리지 않게 짧게 끊는다
    'tell_gears': (BLUEZONE + 'Annihilation - Mech/Bluezone_BC0287_annihilation_mech_mechanical_texture_sequence_035.wav', [(0, None, 0)]),
    'tell_alien': (BLUEZONE + 'Invader - Alien Creature/Bluezone_BC0286_invader_alien_scifi_texture_022.wav', [(0.01, 0.62, 0.3)]),
    'tell_cogs': (BLUEZONE + 'Steampunk Mechanical Sounds/Bluezone_BC0282_steampunk_mechanical_mechanism_metal_008.wav', [(0.09, 0.8, 0.3)]),
    'collapse_mech': (BLUEZONE + 'Annihilation - Mech/Bluezone_BC0287_annihilation_mech_mechanical_texture_sequence_modulation_002.wav', [(0.13, None, 0)]),
    'collapse_steam': (BLUEZONE + 'Demolisher - Robot/Bluezone_BC0290_demolisher_pneumatic_texture_007.wav', [(0, None, 0)]),
    'collapse_rubble': (BLUEZONE + 'Building Collapse/Bluezone_BC0275_building_collapse_debris_falling_rock_rubble_glass_010.wav', [(0.09, None, 0)]),
    'explode_drone': (BLUEZONE + 'Combat Drone/Bluezone_BC0288_combat_drone_weapon_explosion_004.wav', [(0, None, 0)]),
    'explode_urban': (BLUEZONE + 'Detonation - Explosion/Bluezone_BC0277_explosion_urban_004_02.wav', [(0, None, 0)]),
    'explode_broadside': ('Gladestock Studios - Naval Warfare/GS broadside 001.wav', [(0, None, 0)]),

    # 잇달아 나는 소리는 다음 것을 가리지 않게 짧게 끊는다
    'gun_heavy': (WEAPON + 'SCIWeap_Heavyweapon12 Shot 04_DDUMAIS_NONE.wav', [(0.05, 0.3, 0.2)]),
    'gun_mech': (BLUEZONE + 'Annihilation - Mech/Bluezone_BC0287_annihilation_mech_weapon_scifi_shot_004.wav', [(0.06, 0.36, 0.24)]),
    'gun_alien': (BLUEZONE + 'Invader - Alien Creature/Bluezone_BC0286_invader_weapon_scifi_shot_002.wav', [(0.03, 0.34, 0.22)]),
    'missile_launcher': (BLUEZONE + 'Detonation - Explosion/Bluezone_BC0277_weapon_smoke_grenade_launcher_003.wav', [(0, 0.6, 0.35)]),
    'missile_firework': ('InspectorJ - Essentials 03 Fireworks/FRWKComr_InsJ_Fireworks_Launch_Close_01-03.wav', [(0.22, 0.75, 0.45)]),
    'missile_whistle': ('InspectorJ - Essentials 03 Fireworks/FRWKComr_InsJ_Fireworks_Single_Close_03-10-Whistle.wav', [(0.05, 0.75, 0.35)]),
    'cannon_broadside': ('Gladestock Studios - Naval Warfare/GS broadside 001.wav', [(0.03, 2.4, 1.2)]),
    'cannon_mortar': (BLUEZONE + 'Detonation - Explosion/Bluezone_BC0277_explosion_mortar_002_01.wav', [(0, None, 0)]),
    'cannon_beam': (BLUEZONE + 'Soundwave - Robot/Bluezone_BC0284_soundwave_weapon_scifi_shot_007_02.wav', [(0, None, 0)]),
    'ping_robot': (BLUEZONE + 'Demolisher - Robot/Bluezone_BC0290_demolisher_metal_impact_002.wav', [(0.1, 0.26, 0.2)]),
    'ping_debris': (BLUEZONE + 'Invader - Alien Creature/Bluezone_BC0286_invader_debris_impact_011.wav', [(0, 0.26, 0.18)]),
    'ping_steel': (DUMAIS + 'Sword Slash Impact V2 Assorted 18_DDUMAIS_NONE.wav', [(0.125, 0.24, 0.18)]),
    'blast_drone': (BLUEZONE + 'Combat Drone/Bluezone_BC0288_combat_drone_weapon_explosion_004.wav', [(0, 1.4, 1.0)]),
    'blast_mortar': (BLUEZONE + 'Detonation - Explosion/Bluezone_BC0277_explosion_mortar_002_01.wav', [(0, 1.3, 0.8)]),
    'blast_urban': (BLUEZONE + 'Detonation - Explosion/Bluezone_BC0277_explosion_urban_004_02.wav', [(0, 1.5, 1.0)]),
    'load_gadget': ('David Dumais Audio - Steampunk Mech SFX/MACHMech_Steampunk Gadget Reload 04_DDUMAIS_NONE.wav', [(0.46, 0.75, 0.3)]),
    'load_gears': (BLUEZONE + 'Steampunk Mechanical Sounds/Bluezone_BC0282_steampunk_mechanical_gear_chain_element_start_stop_014.wav', [(0.12, 0.7, 0.35)]),
    'load_bolt': (BLUEZONE + 'Steampunk Mechanical Sounds/Bluezone_BC0282_steampunk_mechanical_mechanism_metal_039_03.wav', [(0.2, 0.5, 0.1)]),
    'empty_glitch': ('CB Sound Design - Defect – Hum, Noise And Glitches/DEFECT_Digital_Glitch_6.wav', [(0, 0.22, 0.12)]),
    'empty_casing': (BLUEZONE + 'Detonation - Explosion/Bluezone_BC0277_cartridge_case_handling_018.wav', [(0.42, 0.2, 0.06)]),
    'empty_panel': ('CB Sound Design - Cyberdeck - Hologram & Transmissions Sound Effects/CYBERDECK_General_UI_18.wav', [(0.2, 0.26, 0.12)]),
    # 회피 분사보다 길게 남아야 돌격으로 들린다
    'rush_boom': (BLUEZONE + 'Combat Drone/Bluezone_BC0288_combat_drone_jet_texture_sonic_boom_002.wav', [(0, 2.4, 1.5)]),
    'rush_flyby': ('CB Sound Design - Exoplanets - Drones & Atmosphere Sound Effects/Sci-Fi_FlyBy_18.wav', [(1.28, 2.2, 1.2)]),
    'rush_surge': (CB + 'Cinematic_Whoosh_Hit_8.wav', [(2.84, None, 0)]),
    'leap_steam': (BLUEZONE + 'Demolisher - Robot/Bluezone_BC0290_demolisher_pneumatic_texture_007.wav', [(0, 0.9, 0.6)]),
    'leap_burst': ('David Dumais Audio - Magic Sound FX Pack 2/MagicPack2_WaterExplosions_Explosion2-004.wav', [(0.045, 1.1, 0.7)]),
    'leap_cannon': ('Dramatic Cat - Potato Gun – Pipe-based Cannon/Potato Gun Shot Without Canon MS.wav', [(t, 0.8, 0.4) for t in (0.01, 3.0, 6.01, 9.0, 12.0)]),
    'land_cannonball': ('Gladestock Studios - Naval Warfare/GS cannonball impact 005.wav', [(0.09, 1.0, 0.5)]),
    'land_robot': (BLUEZONE + 'Soundwave - Robot/Bluezone_BC0284_soundwave_robot_footsteps_001.wav', [(0.05, None, 0)]),
    'land_debris': (BLUEZONE + 'Invader - Alien Creature/Bluezone_BC0286_invader_debris_impact_011.wav', [(0, None, 0)]),
    'alert_beeps': ('Justsoundeffects - Futuristic Interface/SCIAlrm_Simple Alarm Medium 07_JSE_FI.wav', [(0, 0.73, 0.02)]),
    'alert_panel': ('CB Sound Design - Cyberdeck - Hologram & Transmissions Sound Effects/CYBERDECK_General_UI_18.wav', [(0, 0.8, 0.1)]),
    'alert_ratchet': (BLUEZONE + 'Steampunk Mechanical Sounds/Bluezone_BC0282_steampunk_mechanical_metal_element_alarm_mechanism_001.wav', [(0.02, 0.85, 0.2)]),
    'repair_gadget': ('David Dumais Audio - Steampunk Mech SFX/EQUIPTech_Steampunk High Tech Gadget 03_DDUMAIS_NONE.wav', [(0.18, 0.85, 0.3)]),
    'repair_confirm': ('Justsoundeffects - Futuristic Interface/UIAlert_Confirm Access Granted 02_JSE_FI.wav', [(0.01, 1.4, 0.3)]),
    'repair_beacon': (BLUEZONE + 'Combat Drone/Bluezone_BC0288_combat_drone_texture_beacon_002.wav', [(0, None, 0)]),
}

# 누르고 있는 동안 이어지는 소리. 이름: (파일, 시작, 앞부분, 도는 부분, 겹치는 부분). 단위는 초다.
# 앞부분은 한 번만 나고 그 뒤가 되풀이된다. 앞부분의 길이는 beds.ts에도 똑같이 적는다.
# 이음매가 들리지 않게, 도는 부분의 끝을 그 시작 바로 앞의 소리와 겹쳐 바꾼다
LOOPS = {
    'jet_flame': ('Ivo Vicic - Industrial gas boiler room/23 Industrial Gas  Boiler room_room tone_boiler near_PAN C.wav', 5.0, 0.5, 6.0, 0.5),
    'jet_liner': ('Hzandbits - Airports & Planes/AEROJet_Airliner In Flight Misc Faint Noises_HZBIT_AirportsPlanes_EM172-stereo.wav', 14.0, 0.5, 6.0, 0.5),
    'jet_engine': (UNIMOG + 'Steady 2400 rpm EXHAUST_DRCA_UNIM_MKH8040.wav', 0.1, 0.5, 4.5, 0.5),
    'charge_rev': (UNIMOG + 'Turn On Start Ramp Rev Up And Down X2 Stop Shutoff MIX_DRCA_UNIM_Mix.wav', 14.4, 2.1, 1.1, 0.3),
    'charge_spell': ('David Dumais Audio - Magic Sound FX Pack 2/MagicPack2_ElectricitySpells_Spell2-002.wav', 0.5, 0.45, 0.6, 0.2),
    'charge_static': ('CB Sound Design - Defect – Hum, Noise And Glitches/DEFECT_Electro_Magnetic_29.wav', 0, 0.8, 0.72, 0.2),
}


def encode(wav, graph, ogg):
    """거른 결과를 게임이 읽는 파일로 만든다."""
    done = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-filter_complex', graph, '-ar', '48000', '-ac', '2', '-map_metadata', '-1', '-c:a', 'libvorbis', '-q:a', '8', ogg], capture_output=True, text=True, encoding='utf-8')
    if done.returncode:
        sys.exit(f'{ogg.stem}: {done.stderr}')
    return ogg


def main():
    """python sound/originals.py [압축 파일]"""
    bundle = Path(sys.argv[1]) if len(sys.argv) > 1 else BUNDLE
    if not bundle.is_file():
        sys.exit(f'묶음이 없다: {bundle}\nhttps://sonniss.com/gameaudiogdc 에서 받은 뒤 그 경로를 적는다.')
    with zipfile.ZipFile(bundle) as z, tempfile.TemporaryDirectory() as tmp:
        inside = {name.rsplit('/', 2)[-2] + '/' + name.rsplit('/', 1)[-1]: name for name in z.namelist() if name.count('/')}
        missing = [file for file, *_ in (*CUTS.values(), *LOOPS.values()) if file not in inside]
        if missing:
            sys.exit('이 압축 파일에 없는 소리: ' + ', '.join(missing))
        made = []
        for name, (file, cuts) in CUTS.items():
            wav = Path(tmp) / 'source.wav'
            wav.write_bytes(z.read(inside[file]))
            for i, (start, length, fade, *gain) in enumerate(cuts, 1):
                # 도중에서 자른 자리가 딱 소리를 내지 않게 양 끝을 아주 짧게 다듬는다
                shape = [f'atrim=start={start}' + (f':duration={length}' if length else ''), 'asetpts=PTS-STARTPTS']
                if start:
                    shape.append('afade=t=in:d=0.003')
                if fade:
                    shape.append(f'afade=t=out:st={length - fade}:d={fade}')
                if gain:
                    shape.append(f'volume={gain[0]}dB')
                made.append(encode(wav, '[0:a]' + ','.join(shape), Path(tmp) / f'{name}_{i:02}.ogg'))
        for name, (file, start, intro, loop, cross) in LOOPS.items():
            wav = Path(tmp) / 'source.wav'
            wav.write_bytes(z.read(inside[file]))
            graph = (f'[0:a]aresample=48000,asplit[x][y];[x]atrim=start={start}:duration={intro + loop},asetpts=PTS-STARTPTS[a];'
                     f'[y]atrim=start={start + intro - cross}:duration={cross},asetpts=PTS-STARTPTS[b];[a][b]acrossfade=d={cross}:c1=qsin:c2=qsin')
            made.append(encode(wav, graph, Path(tmp) / f'{name}_01.ogg'))
        # 하나씩 다 쓴 뒤에 바꿔 끼운다. 도중에 멈춰도 쓰던 소리가 사라지지 않는다
        GAME.mkdir(exist_ok=True)
        for ogg in made:
            part = GAME / f'{ogg.name}.part'
            part.write_bytes(ogg.read_bytes())
            part.replace(GAME / ogg.name)
        # 변형을 줄였을 때 남는 옛 번호만 지운다
        fresh = {ogg.name for ogg in made}
        for old in GAME.glob('*.ogg'):
            if old.name not in fresh and old.stem.rsplit('_', 1)[0] in {**CUTS, **LOOPS}:
                old.unlink()
    print(f'{len(made)}개를 {GAME}에 넣었다')


if __name__ == '__main__':
    main()
