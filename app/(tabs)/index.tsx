import React, { useEffect, useRef, useState } from 'react';
import {
  Alert, Animated, Dimensions, Linking, Modal,
  SafeAreaView, ScrollView, Share, StyleSheet,
  Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ViewShot from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';

  const { width, height } = Dimensions.get('window');

  const C = {
    bg: '#0A0805', card: '#120F0A', card2: '#1A1410',
    gold: '#D4A017', goldLight: '#F0C040',
    redLight: '#FF4444', cream: '#E8D5B0',
    gray1: '#8A7A6A', gray2: '#2A2018', text: '#E8D5B0',
    border: 'rgba(212,160,23,0.2)',
    green: '#2ECC7A', blue: '#4A9EF0', purple: '#9B6DFF',
  };

  const LEVEL_DATA = [
    { lv: 1, min: 0,    max: 100,  title: '修行中',      color: C.gray1,    icon: '🌱', en: 'TRAINEE',     quote: '修行の道、今ここに始まる' },
    { lv: 2, min: 100,  max: 500,  title: '足軽',        color: '#7EC8A0',  icon: '⚔️', en: 'ASHIGARU',    quote: '一歩一歩、歩みを止めるな' },
    { lv: 3, min: 500,  max: 1000, title: '侍',          color: C.blue,     icon: '🗡️', en: 'SAMURAI',     quote: '侍の魂、その刃に宿る' },
    { lv: 4, min: 1000, max: 2000, title: '武将',        color: C.purple,   icon: '🔥', en: 'COMMANDER',   quote: '武将の境地、無心にして無双' },
    { lv: 5, min: 2000, max: 3000, title: '大名',        color: C.goldLight,icon: '👘', en: 'DAIMYO',      quote: '大名の器、天下を望む' },
    { lv: 6, min: 3000, max: 3000, title: 'ゴルフ将軍', color: C.gold,     icon: '⛳', en: 'GOLF SHOGUN', quote: '天下無双。ゴルフ将軍の名を刻め' },
  ];

  const SKILLS = [
    { lv: 2, name: '基本の型',   desc: '修行の基礎を習得',   icon: '⚔️' },
    { lv: 3, name: '鉄の意志',   desc: '心が鍛えられた',     icon: '🗡️' },
    { lv: 4, name: '無心の境地', desc: '雑念が消え去った',   icon: '🔥' },
    { lv: 5, name: '天下無双',   desc: '天下に敵なし',       icon: '👘' },
    { lv: 6, name: '将軍の剣',   desc: '伝説の境地に達した', icon: '🏯' },
  ];

  const OH_RANKS = [
    { threshold:   50, title: '見習い',   icon: '🌱', color: '#7EC8A0', en: 'BEGINNER',   quote: '修行の第一歩を踏み出した' },
    { threshold:  100, title: '足軽',     icon: '⚔️', color: '#8AAF70', en: 'ASHIGARU',   quote: '刃を握る感覚が芽生えた' },
    { threshold:  200, title: '下級武士', icon: '🗡️', color: '#A0C878', en: 'LOW SAMURAI', quote: '体に修行の証が刻まれた' },
    { threshold:  300, title: '武士',     icon: '🛡️', color: C.blue,    en: 'SAMURAI',    quote: '武士の型が身についてきた' },
    { threshold:  500, title: '侍',       icon: '⚔️', color: '#4A9EF0', en: 'BUSHI',      quote: '侍の覚悟が宿った' },
    { threshold:  700, title: '剣豪',     icon: '🔥', color: '#FF8C42', en: 'KENGO',      quote: '剣豪の片鱗が現れた' },
    { threshold: 1000, title: '武将',     icon: '🏹', color: C.purple,  en: 'BUSHO',      quote: '武将の威光が漂う' },
    { threshold: 1500, title: '大名',     icon: '👘', color: C.goldLight,en: 'DAIMYO',    quote: '大名の器、天下を望む' },
    { threshold: 2000, title: '覇王',     icon: '👑', color: '#FF6B6B', en: 'OVERLORD',   quote: '覇王の力が解き放たれた' },
    { threshold: 3000, title: '将軍',     icon: '🏯', color: C.redLight, en: 'SHOGUN',    quote: '将軍の剣、天下無双' },
    { threshold: 4000, title: '天下人',   icon: '🌸', color: '#FF9EBC', en: 'CONQUEROR',  quote: '天下人の名、轟き渡る' },
    { threshold: 5000, title: 'ゴルフ将軍',icon: '⛳', color: C.gold,   en: 'GOLF SHOGUN',quote: '伝説の境地。修行の極みに達した' },
  ];

  function getOHRank(n: number) {
    let rank = null;
    for (const r of OH_RANKS) { if (n >= r.threshold) rank = r; }
    return rank;
  }

  const SCORE_TITLES = [
    { title: '修行中の農民', icon: '🌾', color: C.gray1,    en: 'PEASANT',         minScore: 130 },
    { title: '村人',        icon: '🏘️', color: '#A0856A',  en: 'VILLAGER',        minScore: 120 },
    { title: '見習い足軽',  icon: '🌱', color: '#8AAF70',  en: 'NOVICE ASHIGARU', minScore: 115 },
    { title: '足軽',        icon: '⚔️', color: '#7EC8A0',  en: 'ASHIGARU',        minScore: 110 },
    { title: '熟練足軽',   icon: '🗡️', color: '#5DB896',  en: 'VETERAN FOOT',    minScore: 108 },
    { title: '侍見習い',   icon: '🛡️', color: C.blue,     en: 'SAMURAI CADET',   minScore: 105 },
    { title: '侍',          icon: '⚔️', color: '#4A9EF0',  en: 'SAMURAI',         minScore: 103 },
    { title: '上級侍',     icon: '🔱', color: '#6ABAFF',  en: 'SENIOR SAMURAI',  minScore: 101 },
    { title: '百切り目前の武士', icon: '🏹', color: '#FF8C42', en: 'ALMOST 100',  minScore: 100, maxScore: 100 },
    { title: '百斬り侍',   icon: '🎯', color: C.purple,   en: 'CENTURY SLAYER',  minScore: 99,  maxScore: 99,  isCentury: true },
    { title: '剣士',        icon: '🔥', color: '#FF6B9D',  en: 'SWORDSMAN',       minScore: 97,  maxScore: 98  },
    { title: '剣豪',        icon: '⚡', color: '#FF4444',  en: 'KENGO',           minScore: 95,  maxScore: 96  },
    { title: '武将',        icon: '🏯', color: C.redLight, en: 'COMMANDER',       minScore: 93,  maxScore: 94  },
    { title: '大名',        icon: '👘', color: C.goldLight,en: 'DAIMYO',          minScore: 90,  maxScore: 92  },
    { title: '名大名',      icon: '🌸', color: C.gold,     en: 'GREAT DAIMYO',    minScore: 87,  maxScore: 89  },
    { title: '戦国武将',   icon: '🐉', color: '#FF8C42',  en: 'WARLORD',         minScore: 85,  maxScore: 86  },
    { title: '名将',        icon: '👑', color: '#FFB347',  en: 'GREAT GENERAL',   minScore: 82,  maxScore: 84  },
    { title: '伝説武将',   icon: '⛩️', color: C.cream,   en: 'LEGEND',          minScore: 80,  maxScore: 81  },
    { title: 'ゴルフ将軍', icon: '⛳', color: C.gold,     en: 'GOLF SHOGUN',     minScore: 0,   maxScore: 79  },
  ];

  function getScoreTitle(score: number) {
    if (score >= 130) return SCORE_TITLES[0];
    if (score >= 120) return SCORE_TITLES[1];
    if (score >= 115) return SCORE_TITLES[2];
    if (score >= 110) return SCORE_TITLES[3];
    if (score >= 108) return SCORE_TITLES[4];
    if (score >= 105) return SCORE_TITLES[5];
    if (score >= 103) return SCORE_TITLES[6];
    if (score >= 101) return SCORE_TITLES[7];
    if (score === 100) return SCORE_TITLES[8];
    if (score === 99)  return SCORE_TITLES[9];
    if (score >= 97)   return SCORE_TITLES[10];
    if (score >= 95)   return SCORE_TITLES[11];
    if (score >= 93)   return SCORE_TITLES[12];
    if (score >= 90)   return SCORE_TITLES[13];
    if (score >= 87)   return SCORE_TITLES[14];
    if (score >= 85)   return SCORE_TITLES[15];
    if (score >= 82)   return SCORE_TITLES[16];
    if (score >= 80)   return SCORE_TITLES[17];
    return SCORE_TITLES[18];
  }

  const CATS = [
    { id: 'onehanded', name: '片手打ち',    sub: 'ONE HAND',  goal: 5000, color: C.green,     icon: '🤚' },
    { id: 'full',      name: 'フルショット', sub: 'FULL SHOT', goal: 1500, color: C.goldLight, icon: '🏌️' },
    { id: 'half',      name: 'ハーフ',      sub: 'HALF SHOT', goal: 1500, color: C.blue,      icon: '⛳' },
  ];

  const CLUBS = [
    { id: 'driver', name: 'Driver', icon: '⚔️', color: '#FF6B6B' },
    { id: '3w',     name: '3W',     icon: '🪃', color: '#FF8C42' },
    { id: 'ut',     name: 'UT',     icon: '🗡️',color: '#F0C040' },
    { id: '4i',     name: '4I',     icon: '🔱', color: '#7EC8A0' },
    { id: '5i',     name: '5I',     icon: '🔱', color: '#7EC8A0' },
    { id: '6i',     name: '6I',     icon: '🔱', color: '#7EC8A0' },
    { id: '7i',     name: '7I',     icon: '🔱', color: '#4A9EF0' },
    { id: '8i',     name: '8I',     icon: '🔱', color: '#4A9EF0' },
    { id: '9i',     name: '9I',     icon: '🔱', color: '#4A9EF0' },
    { id: 'pw',     name: 'PW',     icon: '✨', color: '#9B6DFF' },
    { id: 'aw',     name: 'AW',     icon: '✨', color: '#9B6DFF' },
    { id: 'sw',     name: 'SW',     icon: '✨', color: '#C084FC' },
  ];

  type Screen = 'title' | 'menu' | 'practice' | 'status' | 'titles' | 'records' | 'guide' | 'guide2' | 'map' | 'castlemap' | 'boss' | 'equipment' | 'ranking' | 'achievement' | 'share';

  const REGIONS = [
    { id: 'hokkaido', name: '北海道', threshold: 300,  icon: '🌸', color: '#4A9EF0' },
    { id: 'tohoku',   name: '東北',   threshold: 600,  icon: '⛩️', color: '#7EC8A0' },
    { id: 'kanto',    name: '関東',   threshold: 1000, icon: '🏯', color: '#FF8C42' },
    { id: 'chubu',    name: '中部',   threshold: 1500, icon: '🗻', color: '#9B6DFF' },
    { id: 'kansai',   name: '関西',   threshold: 2100, icon: '🌸', color: '#FF6B6B' },
    { id: 'chugoku',  name: '中国',   threshold: 2800, icon: '🌊', color: '#F0C040' },
    { id: 'shikoku',  name: '四国',   threshold: 3600, icon: '🍊', color: '#2ECC7A' },
    { id: 'kyushu',   name: '九州',   threshold: 4500, icon: '🌋', color: '#FF4444' },
  ];

  const DAILY_QUESTS = [
    { id: 'onehanded', label: '片手打ち',    goal: 100, icon: '🤚', color: '#2ECC7A' },
    { id: 'half',      label: 'ハーフショット', goal: 50, icon: '⛳', color: '#4A9EF0' },
    { id: 'full',      label: 'フルショット',  goal: 30, icon: '🏌️', color: '#F0C040' },
  ];

  const CASTLES = [
    { id: 'beginner', name: '初心者の里', threshold: 200,  icon: '🏘️', color: '#7EC8A0', en: 'BEGINNER VILLAGE'  },
    { id: 'samurai',  name: '侍の城',     threshold: 600,  icon: '⚔️',  color: '#4A9EF0', en: 'SAMURAI CASTLE'    },
    { id: 'busho',    name: '武将の城',   threshold: 1500, icon: '🏯',  color: '#9B6DFF', en: 'COMMANDER CASTLE'  },
    { id: 'daimyo',   name: '大名の城',   threshold: 3000, icon: '👘',  color: '#F0C040', en: 'DAIMYO CASTLE'     },
    { id: 'shogun',   name: '将軍の城',   threshold: 5500, icon: '⛳',  color: '#D4A017', en: 'SHOGUN CASTLE'     },
  ];

  function getConqueredCastleCount(pt: number) {
    return CASTLES.filter(c => pt >= c.threshold).length;
  }

  const CASTLE_TITLES = [
    { count: 0, title: '修行中',      icon: '🌱', color: C.gray1,    en: 'TRAINEE'     },
    { count: 1, title: '足軽',        icon: '⚔️',  color: '#7EC8A0', en: 'ASHIGARU'    },
    { count: 2, title: '侍',          icon: '🗡️', color: '#4A9EF0', en: 'SAMURAI'      },
    { count: 3, title: '武将',        icon: '🏯',  color: '#9B6DFF', en: 'COMMANDER'   },
    { count: 4, title: '大名',        icon: '👘',  color: '#F0C040', en: 'DAIMYO'      },
    { count: 5, title: 'ゴルフ将軍', icon: '⛳',  color: '#D4A017', en: 'GOLF SHOGUN' },
  ];

  function getCastleTitle(count: number) {
    return CASTLE_TITLES[Math.min(count, CASTLE_TITLES.length - 1)];
  }

  const BOSS_TIERS = [
    { id: 'beginner', name: '初級', color: '#7EC8A0', icon: '🌱' },
    { id: 'mid',      name: '中級', color: '#4A9EF0', icon: '⚔️' },
    { id: 'upper',    name: '上級', color: '#9B6DFF', icon: '🔥' },
    { id: 'final',    name: '最終', color: '#D4A017', icon: '👑' },
  ];

  const BOSSES = [
    { id:'b01', tier:'beginner', name:'草むらの盗賊',  hp:300,       reward:20,      icon:'🌿', color:'#7EC8A0', isFinal:false },
    { id:'b02', tier:'beginner', name:'山の番人',      hp:700,       reward:40,      icon:'⛰️', color:'#7EC8A0', isFinal:false },
    { id:'b03', tier:'beginner', name:'谷の怪物',      hp:1500,      reward:80,      icon:'🌊', color:'#7EC8A0', isFinal:false },
    { id:'b04', tier:'beginner', name:'森の鬼',        hp:3500,      reward:150,     icon:'🌲', color:'#7EC8A0', isFinal:false },
    { id:'b05', tier:'beginner', name:'足軽大将',      hp:8000,      reward:300,     icon:'🏹', color:'#7EC8A0', isFinal:false },
    { id:'b06', tier:'mid',      name:'侍の亡霊',      hp:18000,     reward:600,     icon:'👻', color:'#4A9EF0', isFinal:false },
    { id:'b07', tier:'mid',      name:'二刀流の剣士',  hp:40000,     reward:1200,    icon:'🗡️', color:'#4A9EF0', isFinal:false },
    { id:'b08', tier:'mid',      name:'鎧武者',        hp:90000,     reward:2500,    icon:'🛡️', color:'#4A9EF0', isFinal:false },
    { id:'b09', tier:'mid',      name:'鬼将軍',        hp:200000,    reward:5000,    icon:'👹', color:'#4A9EF0', isFinal:false },
    { id:'b10', tier:'mid',      name:'赤鬼将軍',      hp:450000,    reward:10000,   icon:'🔴', color:'#4A9EF0', isFinal:false },
    { id:'b11', tier:'upper',    name:'闇の刺客',      hp:1000000,   reward:20000,   icon:'🌑', color:'#9B6DFF', isFinal:false },
    { id:'b12', tier:'upper',    name:'鉄の守護者',    hp:2200000,   reward:40000,   icon:'🔒', color:'#9B6DFF', isFinal:false },
    { id:'b13', tier:'upper',    name:'武将の亡霊',    hp:5000000,   reward:80000,   icon:'👾', color:'#9B6DFF', isFinal:false },
    { id:'b14', tier:'upper',    name:'大名の刺客',    hp:11000000,  reward:160000,  icon:'🔱', color:'#9B6DFF', isFinal:false },
    { id:'b15', tier:'upper',    name:'鉄壁の剣聖',    hp:25000000,  reward:320000,  icon:'💫', color:'#9B6DFF', isFinal:false },
    { id:'b16', tier:'final',    name:'将軍の影',      hp:55000000,  reward:640000,  icon:'🌙', color:'#D4A017', isFinal:false },
    { id:'b17', tier:'final',    name:'暗黒大名',      hp:120000000, reward:1280000, icon:'🌑', color:'#D4A017', isFinal:false },
    { id:'b18', tier:'final',    name:'魔神将軍',      hp:270000000, reward:2500000, icon:'😈', color:'#D4A017', isFinal:false },
    { id:'b19', tier:'final',    name:'天魔王',        hp:600000000, reward:5000000, icon:'🌌', color:'#FF8C42', isFinal:false },
    { id:'b20', tier:'final',    name:'覇王「終焉」',  hp:1500000000,reward:12000000,icon:'👑', color:'#FF4444', isFinal:true  },
  ];

  const BOSS_DMG: Record<string, number> = { onehanded: 1, half: 2, full: 3, course: 50 };

  const RARITY = {
    N:   { label: 'N',   color: '#8A7A6A', bg: '#1A1410' },
    R:   { label: 'R',   color: '#4A9EF0', bg: '#0D1E35' },
    SR:  { label: 'SR',  color: '#9B6DFF', bg: '#1A1030' },
    SSR: { label: 'SSR', color: '#D4A017', bg: '#2A1A00' },
  } as const;
  type RarityKey = keyof typeof RARITY;

  const EQUIPMENTS = [
    { id: 'bamboo_club',  name: '竹の打棒',     icon: '🎋', rarity: 'N'   as RarityKey, power: 50,   desc: '修行者の素朴な一本' },
    { id: 'iron_blade',   name: '鉄の刃',       icon: '🗡️', rarity: 'R'   as RarityKey, power: 200,  desc: '鍛えられた鉄の剣' },
    { id: 'silver_katana',name: '銀の太刀',     icon: '⚔️', rarity: 'R'   as RarityKey, power: 350,  desc: '光輝く銀の刃' },
    { id: 'dragon_fang',  name: '龍の牙',       icon: '🐉', rarity: 'SR'  as RarityKey, power: 800,  desc: '伝説の龍より授かりし牙' },
    { id: 'thunder_iron', name: '雷神の剛鉄',   icon: '⚡', rarity: 'SR'  as RarityKey, power: 1500, desc: '雷を纏いし神器' },
    { id: 'shogun_sword', name: '将軍の名刀',   icon: '👑', rarity: 'SSR' as RarityKey, power: 5000, desc: '天下無双の究極装備' },
  ];

  const ACHIEVEMENTS = [
    { id: 'practice10',   name: '修行開始',     desc: '10球打つ',            goal: 10,    icon: '🌱', category: 'practice', color: '#7EC8A0' },
    { id: 'practice100',  name: '百球の修行',   desc: '100球打つ',           goal: 100,   icon: '⚔️', category: 'practice', color: '#4A9EF0' },
    { id: 'practice1000', name: '千球の侍',     desc: '1000球打つ',          goal: 1000,  icon: '🗡️', category: 'practice', color: '#9B6DFF' },
    { id: 'practice5000', name: '五千球の武将', desc: '5000球打つ',          goal: 5000,  icon: '🔥', category: 'practice', color: '#FF8C42' },
    { id: 'boss1',        name: '初討伐',       desc: 'ボスを1体倒す',       goal: 1,     icon: '🐉', category: 'boss',     color: '#7EC8A0' },
    { id: 'boss5',        name: 'ボスハンター', desc: 'ボス5体討伐',         goal: 5,     icon: '⚔️', category: 'boss',     color: '#4A9EF0' },
    { id: 'boss10',       name: '強敵討伐者',   desc: 'ボス10体討伐',        goal: 10,    icon: '🌑', category: 'boss',     color: '#9B6DFF' },
    { id: 'boss20',       name: '魔王討伐者',   desc: 'ボス20体討伐',        goal: 20,    icon: '👑', category: 'boss',     color: '#FF4444' },
    { id: 'equip1',       name: '初装備',       desc: '装備を入手する',      goal: 1,     icon: '🎒', category: 'equip',    color: '#7EC8A0' },
    { id: 'equip5',       name: '武器商人',     desc: '装備を5個入手する',   goal: 5,     icon: '⚡', category: 'equip',    color: '#9B6DFF' },
    { id: 'equipSSR',     name: '伝説の装備',   desc: 'SSR装備を入手する',   goal: 1,     icon: '👑', category: 'equip',    color: '#D4A017' },
    { id: 'castle1',      name: '城攻略',       desc: '城を1つ制覇する',     goal: 1,     icon: '🏘️', category: 'castle',   color: '#7EC8A0' },
    { id: 'castle3',      name: '攻城の勇者',   desc: '城を3つ制覇する',     goal: 3,     icon: '🏯', category: 'castle',   color: '#9B6DFF' },
    { id: 'castle5',      name: '城マスター',   desc: '城5つ全制覇',         goal: 5,     icon: '⛳', category: 'castle',   color: '#D4A017' },
    { id: 'power1000',    name: '戦闘力1000',   desc: '戦闘力1000到達',      goal: 1000,  icon: '⚡', category: 'power',    color: '#4A9EF0' },
    { id: 'power10000',   name: '戦闘力10000',  desc: '戦闘力10000到達',     goal: 10000, icon: '🔥', category: 'power',    color: '#9B6DFF' },
    { id: 'power50000',   name: '覇者の戦闘力', desc: '戦闘力50000到達',     goal: 50000, icon: '👑', category: 'power',    color: '#D4A017' },
  ];

  const POWER_RANKS = [
    { min: 0,    label: '修行見習い', color: C.gray1,    icon: '🌱' },
    { min: 500,  label: '足軽',      color: '#7EC8A0',  icon: '⚔️' },
    { min: 1200, label: '侍',        color: '#4A9EF0',  icon: '🗡️' },
    { min: 2500, label: '武将',      color: '#9B6DFF',  icon: '🔥' },
    { min: 4000, label: '大名',      color: '#F0C040',  icon: '👘' },
    { min: 6000, label: 'ゴルフ将軍', color: '#D4A017', icon: '⛳' },
  ];

  function getPowerRank(p: number) {
    let rank = POWER_RANKS[0];
    for (const r of POWER_RANKS) { if (p >= r.min) rank = r; }
    return rank;
  }

  function calcGolfPower(params: {
    counts: Record<string, number>;
    totalHalf: number;
    totalFull: number;
    courseCount: number;
    conqueredCastleCount: number;
    bossReward: number;
    equipmentPower: number;
  }) {
    const { counts, totalHalf, totalFull, courseCount, conqueredCastleCount, bossReward, equipmentPower } = params;
    return Math.floor(
      (counts.onehanded ?? 0) * 1 +
      totalHalf * 2 +
      totalFull * 3 +
      courseCount * 50 +
      conqueredCastleCount * 100 +
      bossReward +
      equipmentPower
    );
  }

  function getTodayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  }

  function getConqueredCount(exp: number) {
    return REGIONS.filter(r => exp >= r.threshold).length;
  }

  function getLv(exp: number) {
    for (let i = LEVEL_DATA.length - 1; i >= 0; i--) {
      if (exp >= LEVEL_DATA[i].min) return LEVEL_DATA[i];
    }
    return LEVEL_DATA[0];
  }

  // ========== LEVEL UP MODAL ==========
  function LevelUpModal({ visible, lv, onClose }: any) {
    const scale = useRef(new Animated.Value(0)).current;
    const opacity = useRef(new Animated.Value(0)).current;
    const pulse = useRef(new Animated.Value(0.3)).current;
    useEffect(() => {
      if (visible) {
        Animated.parallel([
          Animated.spring(scale, { toValue: 1, tension: 50, friction: 7, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }),
          Animated.loop(Animated.sequence([
            Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: true }),
            Animated.timing(pulse, { toValue: 0.3, duration: 900, useNativeDriver: true }),
          ])),
        ]).start();
      } else { scale.setValue(0); opacity.setValue(0); }
    }, [visible]);
    if (!lv) return null;
    return (
      <Modal visible={visible} transparent>
        <Animated.View style={[lu.overlay, { opacity }]}>
          <Animated.View style={[lu.card, { transform: [{ scale }], borderColor: lv.color }]}>
            <Animated.Text style={[lu.spark, { opacity: pulse, color: lv.color }]}>—— ✦ ——</Animated.Text>
            <Text style={lu.rankUp}>RANK UP</Text>
            <Text style={lu.icon}>{lv.icon}</Text>
            <Text style={[lu.title, { color: lv.color }]}>「{lv.title}」</Text>
            <Text style={lu.sub}>称号を授かった</Text>
            <View style={[lu.divider, { backgroundColor: lv.color }]} />
            <Text style={lu.quote}>{lv.quote}</Text>
            <TouchableOpacity style={[lu.btn, { borderColor: lv.color }]} onPress={onClose}>
              <Text style={[lu.btnText, { color: lv.color }]}>修行を続ける</Text>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>
      </Modal>
    );
  }
  const lu = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.95)', alignItems: 'center', justifyContent: 'center' },
    card: { backgroundColor: C.card, borderRadius: 4, padding: 36, alignItems: 'center',
      width: width * 0.82, borderWidth: 1.5, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.9, shadowRadius: 30, elevation: 20 },
    spark: { fontSize: 14, letterSpacing: 10, marginBottom: 12 },
    rankUp: { fontSize: 11, fontWeight: '900', color: C.gray1, letterSpacing: 6, marginBottom: 16 },
    icon: { fontSize: 64, marginBottom: 12 },
    title: { fontSize: 34, fontWeight: '900', marginBottom: 8, letterSpacing: 4 },
    sub: { fontSize: 13, color: C.gray1, marginBottom: 16 },
    divider: { height: 1, width: 60, marginBottom: 16, opacity: 0.5 },
    quote: { fontSize: 14, color: C.cream, textAlign: 'center', lineHeight: 24, marginBottom: 28 },
    btn: { paddingHorizontal: 40, paddingVertical: 14, borderRadius: 2, borderWidth: 1 },
    btnText: { fontSize: 14, fontWeight: '900', letterSpacing: 3 },
  });

  // ========== OH RANK MODAL ==========
  function OHRankModal({ visible, rank, onClose }: any) {
    const scale = useRef(new Animated.Value(0)).current;
    const opacity = useRef(new Animated.Value(0)).current;
    const glow = useRef(new Animated.Value(0.3)).current;
    const shine = useRef(new Animated.Value(-width)).current;

    useEffect(() => {
      if (visible) {
        scale.setValue(0); opacity.setValue(0); shine.setValue(-width);
        Animated.parallel([
          Animated.spring(scale, { toValue: 1, tension: 45, friction: 6, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }),
          Animated.timing(shine, { toValue: width * 2, duration: 900, delay: 400, useNativeDriver: true }),
          Animated.loop(Animated.sequence([
            Animated.timing(glow, { toValue: 1, duration: 800, useNativeDriver: true }),
            Animated.timing(glow, { toValue: 0.3, duration: 800, useNativeDriver: true }),
          ])),
        ]).start();
      }
    }, [visible]);

    if (!rank) return null;
    return (
      <Modal visible={visible} transparent animationType="none">
        <Animated.View style={[orm.overlay, { opacity }]}>
          <Animated.View style={[orm.card, { transform: [{ scale }], borderColor: rank.color }]}>
            {/* 光沢エフェクト */}
            <Animated.View style={[orm.shineBar, { transform: [{ translateX: shine }] }]} />
            <Text style={[orm.rankUpLabel, { color: rank.color }]}>— RANK UP —</Text>
            <Animated.Text style={[orm.icon, { opacity: glow }]}>{rank.icon}</Animated.Text>
            <Text style={[orm.rankTitle, { color: rank.color }]}>「{rank.title}」</Text>
            <Text style={orm.rankEn}>{rank.en}</Text>
            <View style={[orm.divider, { backgroundColor: rank.color }]} />
            <Text style={orm.quote}>{rank.quote}</Text>
            <View style={[orm.threshBadge, { borderColor: rank.color + '60' }]}>
              <Text style={[orm.threshText, { color: rank.color }]}>🤚 {rank.threshold.toLocaleString()}球 達成</Text>
            </View>
            <TouchableOpacity style={[orm.closeBtn, { borderColor: rank.color }]} onPress={onClose}>
              <Text style={[orm.closeBtnText, { color: rank.color }]}>修行を続ける</Text>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>
      </Modal>
    );
  }

  const orm = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.92)', alignItems: 'center', justifyContent: 'center' },
    card: { backgroundColor: C.card, borderRadius: 6, padding: 36, alignItems: 'center',
      width: width * 0.84, borderWidth: 2, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 1, shadowRadius: 40, elevation: 30, overflow: 'hidden' },
    shineBar: { position: 'absolute', top: 0, bottom: 0, width: 60, backgroundColor: 'rgba(255,255,255,0.07)', transform: [{ skewX: '-20deg' }] },
    rankUpLabel: { fontSize: 11, fontWeight: '900', letterSpacing: 8, marginBottom: 18 },
    icon: { fontSize: 72, marginBottom: 12 },
    rankTitle: { fontSize: 32, fontWeight: '900', letterSpacing: 4, marginBottom: 4 },
    rankEn: { fontSize: 11, color: C.gray1, fontWeight: '700', letterSpacing: 5, marginBottom: 18 },
    divider: { height: 1, width: 60, marginBottom: 16, opacity: 0.5 },
    quote: { fontSize: 14, color: C.cream, textAlign: 'center', lineHeight: 24, marginBottom: 20 },
    threshBadge: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 6, marginBottom: 24 },
    threshText: { fontSize: 13, fontWeight: '800', letterSpacing: 1 },
    closeBtn: { paddingHorizontal: 40, paddingVertical: 14, borderRadius: 2, borderWidth: 1 },
    closeBtnText: { fontSize: 14, fontWeight: '900', letterSpacing: 3 },
  });

  // ========== SCORE TITLE MODAL ==========
  function ScoreTitleModal({ visible, titleData, onClose }: any) {
    const scale = useRef(new Animated.Value(0.3)).current;
    const opacity = useRef(new Animated.Value(0)).current;
    const glow = useRef(new Animated.Value(0.3)).current;
    const shine = useRef(new Animated.Value(-width)).current;

    useEffect(() => {
      if (visible && titleData) {
        scale.setValue(0.3); opacity.setValue(0); shine.setValue(-width);
        Animated.parallel([
          Animated.spring(scale, { toValue: 1, tension: 40, friction: 6, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 1, duration: 350, useNativeDriver: true }),
          Animated.timing(shine, { toValue: width * 2, duration: 800, delay: 300, useNativeDriver: true }),
          Animated.loop(Animated.sequence([
            Animated.timing(glow, { toValue: 1, duration: 700, useNativeDriver: true }),
            Animated.timing(glow, { toValue: 0.3, duration: 700, useNativeDriver: true }),
          ])),
        ]).start();
        const timer = setTimeout(onClose, 4500);
        return () => clearTimeout(timer);
      }
    }, [visible]);

    if (!titleData) return null;
    return (
      <Modal visible={visible} transparent animationType="none">
        <TouchableOpacity style={stm.overlay} activeOpacity={1} onPress={onClose}>
          <Animated.View style={[stm.card, { transform: [{ scale }], opacity, borderColor: titleData.color }]}>
            <Animated.View style={[stm.shine, { transform: [{ translateX: shine }] }]} />
            {titleData.isCentury && (
              <View style={stm.centuryBox}>
                <Text style={stm.centuryTop}>🎊 おめでとう！</Text>
                <Text style={[stm.centuryBig, { color: C.goldLight }]}>百斬り達成！</Text>
                <View style={[stm.cdivider, { backgroundColor: C.gold }]} />
              </View>
            )}
            <Text style={[stm.acquiredLabel, { color: titleData.color }]}>— 称号獲得 —</Text>
            <Animated.Text style={[stm.icon, { opacity: glow }]}>{titleData.icon}</Animated.Text>
            <Text style={[stm.titleText, { color: titleData.color }]}>「{titleData.title}」</Text>
            <Text style={stm.enText}>{titleData.en}</Text>
            <View style={[stm.divider, { backgroundColor: titleData.color }]} />
            <Text style={stm.tapClose}>タップで閉じる</Text>
          </Animated.View>
        </TouchableOpacity>
      </Modal>
    );
  }

  const stm = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.88)', alignItems: 'center', justifyContent: 'center' },
    card: { backgroundColor: C.card, borderRadius: 8, padding: 36, alignItems: 'center',
      width: width * 0.82, borderWidth: 2, overflow: 'hidden',
      shadowOffset: { width: 0, height: 0 }, shadowOpacity: 1, shadowRadius: 40, elevation: 30 },
    shine: { position: 'absolute', top: 0, bottom: 0, width: 80, backgroundColor: 'rgba(255,255,255,0.06)', transform: [{ skewX: '-20deg' }] },
    centuryBox: { alignItems: 'center', marginBottom: 12 },
    centuryTop: { fontSize: 18, fontWeight: '900', color: C.gold, marginBottom: 4 },
    centuryBig: { fontSize: 26, fontWeight: '900', letterSpacing: 2 },
    cdivider: { height: 1, width: 80, marginTop: 12, marginBottom: 4, opacity: 0.5 },
    acquiredLabel: { fontSize: 11, fontWeight: '900', letterSpacing: 6, marginBottom: 16 },
    icon: { fontSize: 72, marginBottom: 12 },
    titleText: { fontSize: 28, fontWeight: '900', letterSpacing: 3, marginBottom: 4 },
    enText: { fontSize: 11, color: C.gray1, fontWeight: '700', letterSpacing: 5, marginBottom: 20 },
    divider: { height: 1, width: 50, opacity: 0.4, marginBottom: 16 },
    tapClose: { fontSize: 11, color: C.gray1, letterSpacing: 2 },
  });

  // ========== SCORE INPUT MODAL ==========
  function ScoreInputModal({ visible, onSubmit, onClose }: any) {
    const [input, setInput] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = () => {
      const score = parseInt(input, 10);
      if (isNaN(score) || score < 50 || score > 200) {
        setError('50〜200の間で入力してください');
        return;
      }
      setError(''); setInput('');
      onSubmit(score);
    };

    return (
      <Modal visible={visible} transparent animationType="fade">
        <View style={sim.overlay}>
          <View style={sim.card}>
            <Text style={sim.title}>⚔️ 出陣記録</Text>
            <Text style={sim.sub}>コースでのスコアを入力してください</Text>
            <TextInput
              style={sim.input}
              value={input}
              onChangeText={t => { setInput(t); setError(''); }}
              keyboardType="number-pad"
              placeholder="例: 98"
              placeholderTextColor={C.gray1}
              maxLength={3}
            />
            {!!error && <Text style={sim.error}>{error}</Text>}
            <View style={sim.btnRow}>
              <TouchableOpacity style={sim.cancelBtn} onPress={() => { setInput(''); setError(''); onClose(); }}>
                <Text style={sim.cancelText}>キャンセル</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[sim.submitBtn, !input && { opacity: 0.4 }]}
                onPress={handleSubmit}
                disabled={!input}
              >
                <Text style={sim.submitText}>記録する</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  }

  const sim = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', alignItems: 'center', justifyContent: 'center' },
    card: { backgroundColor: C.card, borderRadius: 16, padding: 28, width: width * 0.86,
      borderWidth: 1, borderColor: C.gold + '50' },
    title: { fontSize: 20, fontWeight: '900', color: C.goldLight, textAlign: 'center', marginBottom: 8 },
    sub: { fontSize: 12, color: C.gray1, textAlign: 'center', marginBottom: 20 },
    input: { backgroundColor: C.card2, borderWidth: 1, borderColor: C.gold + '60', borderRadius: 10,
      padding: 16, fontSize: 36, fontWeight: '900', color: C.cream, textAlign: 'center',
      marginBottom: 8, letterSpacing: 4 },
    error: { fontSize: 12, color: C.redLight, textAlign: 'center', marginBottom: 8 },
    btnRow: { flexDirection: 'row', gap: 12, marginTop: 12 },
    cancelBtn: { flex: 1, paddingVertical: 14, borderRadius: 8, borderWidth: 1, borderColor: C.gray2, alignItems: 'center' },
    cancelText: { fontSize: 14, color: C.gray1, fontWeight: '700' },
    submitBtn: { flex: 2, paddingVertical: 14, borderRadius: 8, backgroundColor: C.gold, alignItems: 'center' },
    submitText: { fontSize: 14, color: C.bg, fontWeight: '900', letterSpacing: 1 },
  });

  // ========== TITLE SCREEN ==========
  function TitleScreen({ exp, counts, latestScore, courseCount, courseBonus, scoreBonus, currentScoreTitle, dailyProgress, dailyCompleted, golfPower, castlePracticeTotal, totalHalf, totalFull, totalBossReward, equipmentPower, equippedItem, onStart, onEnterScore, onTapOH, onSubOH, onTap10OH }: any) {
    const lv = getLv(exp);
    const nextLv = LEVEL_DATA.find(d => d.lv === lv.lv + 1);
    const xpInLv = exp - lv.min;
    const xpNeeded = (nextLv?.min ?? lv.min) - lv.min;
    const xpPct = xpNeeded > 0 ? Math.min((xpInLv / xpNeeded) * 100, 100) : 100;
    const onehanded = counts.onehanded ?? 0;
    const ohPct = Math.min((onehanded / 5000) * 100, 100);
    const ohRank = getOHRank(onehanded);
    const titleData = currentScoreTitle ?? { title: lv.title, icon: lv.icon, color: lv.color, en: lv.en };

    const powerRank = getPowerRank(golfPower ?? 0);
    const prevPowerRef = useRef(golfPower ?? 0);
    const [powerDelta, setPowerDelta] = useState<number | null>(null);
    const deltaOpacity = useRef(new Animated.Value(0)).current;
    const deltaY = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      const prev = prevPowerRef.current;
      const curr = golfPower ?? 0;
      if (curr > prev && prev > 0) {
        const delta = curr - prev;
        setPowerDelta(delta);
        deltaOpacity.setValue(1);
        deltaY.setValue(0);
        Animated.parallel([
          Animated.sequence([
            Animated.timing(deltaOpacity, { toValue: 1, duration: 100, useNativeDriver: true }),
            Animated.delay(1200),
            Animated.timing(deltaOpacity, { toValue: 0, duration: 500, useNativeDriver: true }),
          ]),
          Animated.timing(deltaY, { toValue: -56, duration: 1800, useNativeDriver: true }),
        ]).start(() => setPowerDelta(null));
      }
      prevPowerRef.current = curr;
    }, [golfPower]);

    const fadeIn = useRef(new Animated.Value(0)).current;
    const slideUp = useRef(new Animated.Value(50)).current;
    const pulse = useRef(new Animated.Value(1)).current;
    const glow = useRef(new Animated.Value(0.04)).current;
    const shimmer = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      Animated.parallel([
        Animated.timing(fadeIn, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.spring(slideUp, { toValue: 0, tension: 45, friction: 9, useNativeDriver: true }),
      ]).start();
      Animated.loop(Animated.sequence([
        Animated.timing(pulse, { toValue: 0.6, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])).start();
      Animated.loop(Animated.sequence([
        Animated.timing(glow, { toValue: 0.08, duration: 3000, useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0.03, duration: 3000, useNativeDriver: true }),
      ])).start();
      Animated.loop(Animated.timing(shimmer, { toValue: 1, duration: 2200, useNativeDriver: true })).start();
    }, []);

    const shimmerX = shimmer.interpolate({ inputRange: [0, 1], outputRange: [-200, 200] });

    return (
      <SafeAreaView style={ts.safe}>
        {/* 背景グロー */}
        <Animated.View style={[ts.bgGlowTop, { opacity: glow }]} />
        <Animated.View style={[ts.bgGlowBot, { opacity: glow }]} />

        <ScrollView contentContainerStyle={ts.container} showsVerticalScrollIndicator={false}>

          {/* ━━━ ヘッダー ━━━ */}
          <Animated.View style={[ts.headerArea, { opacity: fadeIn, transform: [{ translateY: slideUp }] }]}>
            <Text style={ts.gameLabel}>⛳ GOLF SHOGUN RPG ⛳</Text>
            <Text style={ts.mainTitle}>ゴルフ将軍</Text>
            <Text style={{ fontSize: 15, color: C.gold, fontWeight: '800', letterSpacing: 2, marginTop: -8 }}>～100切りRPG～</Text>
            <View style={ts.divRow}>
              <View style={ts.divLine} /><Text style={ts.divGem}>◆</Text><View style={ts.divLine} />
            </View>
            <View style={ts.catchBox}>
              <Text style={ts.catchText}>🏌️ 最速で100切りを目指せ！</Text>
            </View>
          </Animated.View>


          {/* ━━━ ゴルフ戦闘力 ━━━ */}
          <Animated.View style={[ts.powerCard, { opacity: fadeIn, transform: [{ translateY: slideUp }], borderColor: powerRank.color + '90' }]}>
            {/* ヘッダー */}
            <View style={[ts.powerHeader, { borderBottomColor: powerRank.color + '30', backgroundColor: powerRank.color + '10' }]}>
              <Text style={[ts.powerHeaderLabel, { color: powerRank.color }]}>⚡ GOLF POWER</Text>
              <View style={[ts.powerRankBadge, { borderColor: powerRank.color + '70', backgroundColor: powerRank.color + '20' }]}>
                <Text style={[ts.powerRankText, { color: powerRank.color }]}>{powerRank.icon} {powerRank.label}</Text>
              </View>
            </View>
            {/* 数値 */}
            <View style={{ alignItems: 'center', paddingTop: 18, paddingBottom: 8, position: 'relative' }}>
              <Text style={{ fontSize: 11, color: C.gray1, fontWeight: '700', letterSpacing: 4, marginBottom: 4 }}>ゴルフ戦闘力</Text>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6 }}>
                <Text style={{ fontSize: 10, color: powerRank.color, fontWeight: '800' }}>Power</Text>
                <Text style={[ts.powerNum, { color: powerRank.color, textShadowColor: powerRank.color, textShadowRadius: 8 }]}>
                  {(golfPower ?? 0).toLocaleString()}
                </Text>
              </View>
              {/* 差分アニメーション */}
              {powerDelta !== null && (
                <Animated.View style={{ position: 'absolute', top: 6, right: 16,
                  opacity: deltaOpacity, transform: [{ translateY: deltaY }],
                  backgroundColor: '#FFD84D22', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4,
                  borderWidth: 1, borderColor: '#FFD84D60' }}>
                  <Text style={{ fontSize: 18, fontWeight: '900', color: '#FFD84D', letterSpacing: 1 }}>
                    ⚡ +{powerDelta.toLocaleString()}
                  </Text>
                </Animated.View>
              )}
            </View>
            {/* 現在の称号・将軍レベル */}
            {(() => {
              const castleTitle = getCastleTitle(getConqueredCastleCount(castlePracticeTotal ?? 0));
              return (
                <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 20,
                  paddingBottom: 14, paddingHorizontal: 16 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6,
                    backgroundColor: castleTitle.color + '18', borderRadius: 10, borderWidth: 1,
                    borderColor: castleTitle.color + '50', paddingHorizontal: 12, paddingVertical: 5 }}>
                    <Text style={{ fontSize: 11, color: C.gray1 }}>現在の称号</Text>
                    <Text style={{ fontSize: 13, fontWeight: '900', color: castleTitle.color }}>
                      {castleTitle.icon} {castleTitle.title}
                    </Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6,
                    backgroundColor: lv.color + '18', borderRadius: 10, borderWidth: 1,
                    borderColor: lv.color + '50', paddingHorizontal: 12, paddingVertical: 5 }}>
                    <Text style={{ fontSize: 11, color: C.gray1 }}>将軍Lv</Text>
                    <Text style={{ fontSize: 13, fontWeight: '900', color: lv.color }}>Lv{lv.lv}</Text>
                  </View>
                </View>
              );
            })()}
            {/* 内訳 */}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingHorizontal: 16, paddingBottom: 14 }}>
              {[
                { icon: '🤚', val: `片手打ち ×1`, n: Math.floor((counts.onehanded ?? 0) * 1) },
                { icon: '⛳', val: `ハーフ ×2`,   n: Math.floor((totalHalf ?? 0) * 2) },
                { icon: '🏌️', val: `フル ×3`,    n: Math.floor((totalFull ?? 0) * 3) },
                { icon: '🗾', val: `出陣 ×50`,   n: courseCount * 50 },
                { icon: '🏯', val: `城 ×100`,    n: getConqueredCastleCount(castlePracticeTotal ?? 0) * 100 },
                ...(((totalBossReward ?? 0) > 0) ? [{ icon: '🐉', val: `ボス討伐`, n: totalBossReward ?? 0 }] : []),
                ...(((equipmentPower ?? 0) > 0) ? [{ icon: equippedItem?.icon ?? '🎒', val: equippedItem?.name ?? '装備', n: equipmentPower ?? 0 }] : []),
              ].map((item, i) => (
                <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 5,
                  backgroundColor: C.card2, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 }}>
                  <Text style={{ fontSize: 12 }}>{item.icon}</Text>
                  <Text style={{ fontSize: 10, color: C.gray1 }}>{item.val}</Text>
                  <Text style={{ fontSize: 11, color: C.cream, fontWeight: '800' }}>+{item.n}</Text>
                </View>
              ))}
            </View>
          </Animated.View>

          {/* ━━━ 修行マップ（城攻略）━━━ */}
          {(() => {
            const pt = castlePracticeTotal ?? 0;
            const conqueredCnt = getConqueredCastleCount(pt);
            const allCleared = conqueredCnt >= CASTLES.length;
            const castleIdx = CASTLES.findIndex((c, i) => pt < c.threshold && (i === 0 || pt >= CASTLES[i-1].threshold));
            const currentCastle = castleIdx >= 0 ? CASTLES[castleIdx] : null;
            const prevThreshold = currentCastle && castleIdx > 0 ? CASTLES[castleIdx - 1].threshold : 0;
            const gaugeMax = currentCastle ? (currentCastle.threshold - prevThreshold) : 1;
            const gaugeVal = currentCastle ? Math.max(0, pt - prevThreshold) : 0;
            const gaugePct = Math.min((gaugeVal / gaugeMax) * 100, 100);
            const castleColor = allCleared ? C.gold : (currentCastle?.color ?? C.gold);
            return (
              <Animated.View style={[{ width: '100%', backgroundColor: C.card, borderRadius: 20, borderWidth: 1.5, overflow: 'hidden' },
                { opacity: fadeIn, transform: [{ translateY: slideUp }], borderColor: castleColor + '80' }]}>
                {/* ヘッダー */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
                  paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1,
                  borderBottomColor: castleColor + '30', backgroundColor: castleColor + '10' }}>
                  <Text style={{ fontSize: 13, fontWeight: '900', letterSpacing: 2, color: castleColor }}>🏯 修行マップ</Text>
                  <Text style={{ fontSize: 14, fontWeight: '900', color: castleColor }}>
                    {conqueredCnt}<Text style={{ fontSize: 10, color: C.gray1 }}> / {CASTLES.length} 城</Text>
                  </Text>
                </View>
                {/* 称号バッジ */}
                {(() => {
                  const ct = getCastleTitle(conqueredCnt);
                  const regionCnt = getConqueredCount(exp);
                  return (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8,
                      paddingHorizontal: 16, paddingTop: 10, paddingBottom: 0 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5,
                        paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10,
                        backgroundColor: ct.color + '20', borderWidth: 1, borderColor: ct.color + '60' }}>
                        <Text style={{ fontSize: 12 }}>{ct.icon}</Text>
                        <Text style={{ fontSize: 11, fontWeight: '900', color: ct.color }}>「{ct.title}」</Text>
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4,
                        paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10,
                        backgroundColor: C.purple + '15', borderWidth: 1, borderColor: C.purple + '40' }}>
                        <Text style={{ fontSize: 10, color: C.purple, fontWeight: '700' }}>🗾 {regionCnt}/8</Text>
                      </View>
                    </View>
                  );
                })()}
                {allCleared ? (
                  <View style={{ padding: 16, alignItems: 'center' }}>
                    <Text style={{ fontSize: 26 }}>🏆</Text>
                    <Text style={{ fontSize: 14, fontWeight: '900', color: C.gold, marginTop: 6 }}>全城制覇！将軍の道を完走！</Text>
                  </View>
                ) : currentCastle ? (
                  <View style={{ padding: 16, paddingTop: 10 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                      <View style={{ width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
                        backgroundColor: castleColor + '25', borderWidth: 1.5, borderColor: castleColor }}>
                        <Text style={{ fontSize: 24 }}>{currentCastle.icon}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                          <Text style={{ fontSize: 15, fontWeight: '900', color: castleColor }}>{currentCastle.name}</Text>
                          <View style={{ paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, borderWidth: 1, borderColor: castleColor + '70', backgroundColor: castleColor + '20' }}>
                            <Text style={{ fontSize: 9, fontWeight: '900', color: castleColor }}>攻略中</Text>
                          </View>
                        </View>
                        <Text style={{ fontSize: 10, color: C.gray1 }}>あと {(currentCastle.threshold - pt).toLocaleString()} 球</Text>
                      </View>
                      <Text style={{ fontSize: 18, fontWeight: '900', color: castleColor }}>{Math.round(gaugePct)}%</Text>
                    </View>
                    {/* 攻略ゲージ */}
                    <View style={{ height: 12, backgroundColor: C.gray2, borderRadius: 6, overflow: 'hidden', marginBottom: 10 }}>
                      <View style={{ width: `${gaugePct}%` as any, height: '100%', borderRadius: 6, backgroundColor: castleColor,
                        shadowColor: castleColor, shadowOpacity: 0.6, shadowRadius: 4 }} />
                    </View>
                    {/* 城ドット進捗 */}
                    <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                      {CASTLES.map((c) => {
                        const isDone = pt >= c.threshold;
                        return (
                          <View key={c.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 3,
                            paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8,
                            backgroundColor: isDone ? c.color + '25' : C.card2,
                            borderWidth: 1, borderColor: isDone ? c.color + '70' : C.gray2 }}>
                            <Text style={{ fontSize: 9 }}>{isDone ? c.icon : '🔒'}</Text>
                            <Text style={{ fontSize: 9, color: isDone ? c.color : C.gray1, fontWeight: '700' }}>
                              {c.name.slice(0, 3)}
                            </Text>
                          </View>
                        );
                      })}
                    </View>
                  </View>
                ) : null}
              </Animated.View>
            );
          })()}

          {/* ━━━ 天下統一進捗 ━━━ */}
          {(() => {
            const conquered = getConqueredCount(exp);
            const isUnified = conquered >= 8;
            const nextRegion = REGIONS.find(r => exp < r.threshold);
            return (
              <Animated.View style={[ts.unifyCard, { opacity: fadeIn, transform: [{ translateY: slideUp }], borderColor: isUnified ? C.gold + '80' : C.purple + '60' }]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <Text style={[ts.unifyTitle, { color: isUnified ? C.gold : C.purple }]}>
                    {isUnified ? '⛳ 天下統一達成！' : '🗾 天下統一への道'}
                  </Text>
                  <Text style={[ts.unifyCount, { color: isUnified ? C.gold : C.cream }]}>{conquered}<Text style={{ fontSize: 12, color: C.gray1 }}> / 8</Text></Text>
                </View>
                {/* 地域ドット */}
                <View style={{ flexDirection: 'row', gap: 6, marginBottom: 8 }}>
                  {REGIONS.map((r, i) => {
                    const done = exp >= r.threshold;
                    return (
                      <View key={i} style={{ flex: 1, alignItems: 'center', gap: 3 }}>
                        <View style={{ width: '100%', height: 18, borderRadius: 4, backgroundColor: done ? r.color : C.gray2,
                          shadowColor: done ? r.color : 'transparent', shadowOpacity: done ? 0.6 : 0, shadowRadius: 4, elevation: done ? 3 : 0 }} />
                        <Text style={{ fontSize: 7, color: done ? r.color : C.gray1, fontWeight: '700' }}>{r.name.slice(0,2)}</Text>
                      </View>
                    );
                  })}
                </View>
                {nextRegion && !isUnified && (
                  <Text style={{ fontSize: 10, color: C.gray1 }}>
                    次の制圧「{nextRegion.icon}{nextRegion.name}」まで あと {(nextRegion.threshold - exp).toLocaleString()} pt
                  </Text>
                )}
                {isUnified && <Text style={{ fontSize: 12, color: C.gold, fontWeight: '800', textAlign: 'center' }}>全8エリア制覇！ゴルフ将軍の称号を得た！</Text>}
              </Animated.View>
            );
          })()}

          {/* ━━━ 今日の修行 ━━━ */}
          <Animated.View style={[ts.dailyCard, { opacity: fadeIn, transform: [{ translateY: slideUp }], borderColor: dailyCompleted ? C.gold + '80' : C.green + '60' }]}>
            <View style={[ts.dailyHeader, { borderBottomColor: dailyCompleted ? C.gold + '30' : C.green + '25' }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={[ts.dailyTitle, { color: dailyCompleted ? C.gold : C.green }]}>
                  {dailyCompleted ? '✅ 今日の修行　完了！' : '📋 今日の修行'}
                </Text>
              </View>
              <Text style={{ fontSize: 9, color: C.gray1, fontWeight: '600' }}>{getTodayStr()}</Text>
            </View>
            {DAILY_QUESTS.map((q, qi) => {
              const prog = Math.min(dailyProgress?.[q.id] ?? 0, q.goal);
              const pct = (prog / q.goal) * 100;
              const done = prog >= q.goal;
              return (
                <View key={q.id} style={{ paddingHorizontal: 16, paddingVertical: 12,
                  borderBottomWidth: qi < DAILY_QUESTS.length - 1 ? 1 : 0, borderBottomColor: C.gray2 + '80' }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Text style={{ fontSize: 20 }}>{q.icon}</Text>
                      <Text style={{ fontSize: 14, fontWeight: '800', color: done ? q.color : C.cream }}>{q.label}</Text>
                      {done && (
                        <View style={{ backgroundColor: q.color + '30', borderRadius: 10, paddingHorizontal: 9, paddingVertical: 3,
                          borderWidth: 1, borderColor: q.color + '80' }}>
                          <Text style={{ fontSize: 10, color: q.color, fontWeight: '900' }}>✓ 達成！</Text>
                        </View>
                      )}
                    </View>
                    <Text style={{ fontSize: 14, fontWeight: '900', color: done ? q.color : C.cream }}>
                      {prog.toLocaleString()}<Text style={{ fontSize: 11, color: C.gray1, fontWeight: '500' }}> / {q.goal}</Text>
                    </Text>
                  </View>
                  <View style={{ height: 9, backgroundColor: C.gray2, borderRadius: 5, overflow: 'hidden' }}>
                    <View style={{ width: `${pct}%` as any, height: '100%', borderRadius: 5,
                      backgroundColor: done ? q.color : q.color + 'CC',
                      shadowColor: done ? q.color : 'transparent', shadowOpacity: done ? 0.8 : 0, shadowRadius: 4 }} />
                  </View>
                  {!done && (
                    <Text style={{ fontSize: 10, color: C.gray1, marginTop: 4 }}>
                      あと {(q.goal - prog).toLocaleString()} 球
                    </Text>
                  )}
                </View>
              );
            })}
            {dailyCompleted ? (
              <View style={{ padding: 12, alignItems: 'center' }}>
                <Text style={{ fontSize: 12, color: C.gold, fontWeight: '800' }}>⭐ ボーナスEXP +500 獲得済み！</Text>
              </View>
            ) : (
              <View style={{ padding: 12, alignItems: 'center' }}>
                <Text style={{ fontSize: 11, color: C.gray1 }}>全クエスト達成でボーナスEXP +500！</Text>
              </View>
            )}
          </Animated.View>

          {/* ━━━ プレイヤーカード ━━━ */}
          <Animated.View style={[ts.playerCard, { opacity: fadeIn, transform: [{ translateY: slideUp }], borderColor: titleData.color + '80' }]}>
            {/* カードヘッダー */}
            <View style={[ts.cardHeader, { borderBottomColor: titleData.color + '30' }]}>
              <Text style={[ts.cardHeaderLabel, { color: titleData.color }]}>PLAYER STATUS</Text>
            </View>

            {/* アバター + レベル + 称号 */}
            <View style={ts.avatarRow}>
              <View style={[ts.avatarCircle, { borderColor: titleData.color, shadowColor: titleData.color }]}>
                <Text style={ts.avatarIcon}>{titleData.icon}</Text>
                <View style={[ts.lvBadge, { backgroundColor: titleData.color }]}>
                  <Text style={ts.lvBadgeText}>Lv{lv.lv}</Text>
                </View>
              </View>
              <View style={{ flex: 1, gap: 6 }}>
                <View style={[ts.titleTag, { borderColor: titleData.color + '80', backgroundColor: titleData.color + '15' }]}>
                  <Text style={[ts.titleTagText, { color: titleData.color }]}>{titleData.title}</Text>
                </View>
                <Text style={[ts.titleEn, { color: titleData.color + 'AA' }]}>{titleData.en}</Text>
                {/* EXPバー */}
                <View>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                    <Text style={ts.xpLabel}>EXP {xpInLv.toLocaleString()}</Text>
                    <Text style={ts.xpLabel}>{nextLv ? `NEXT ${xpNeeded.toLocaleString()}` : 'MAX'}</Text>
                  </View>
                  <View style={ts.xpTrack}>
                    <View style={[ts.xpFill, { width: `${xpPct}%` as any, backgroundColor: lv.color }]} />
                  </View>
                </View>
              </View>
            </View>

            {/* スタッツ 2列 */}
            <View style={ts.statsGrid}>
              <View style={[ts.statCell, { borderColor: (latestScore ? getScoreTitle(latestScore).color : C.gray1) + '40' }]}>
                <Text style={ts.statIcon}>🏌️</Text>
                <Text style={ts.statKey}>最新スコア</Text>
                <Text style={[ts.statBig, { color: latestScore ? getScoreTitle(latestScore).color : C.gray1 }]}>
                  {latestScore ?? '—'}
                </Text>
              </View>
              <View style={[ts.statCell, { borderColor: C.gold + '40' }]}>
                <Text style={ts.statIcon}>⚔️</Text>
                <Text style={ts.statKey}>出陣記録</Text>
                <Text style={[ts.statBig, { color: C.goldLight }]}>
                  {courseCount}<Text style={ts.statUnit}> 回</Text>
                </Text>
              </View>
            </View>

            {/* 片手打ち進捗バー */}
            <View style={[ts.ohMiniCard, { borderColor: (ohRank?.color ?? C.green) + '40' }]}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <Text style={[ts.ohMiniLabel, { color: ohRank?.color ?? C.green }]}>🤚 片手打ち修行</Text>
                <Text style={[ts.ohMiniCount, { color: ohRank?.color ?? C.green }]}>
                  {onehanded.toLocaleString()} <Text style={{ fontSize: 11, color: C.gray1 }}>/ 5,000</Text>
                </Text>
              </View>
              <View style={ts.ohMiniTrack}>
                <View style={[ts.ohMiniFill, { width: `${ohPct}%` as any, backgroundColor: ohRank?.color ?? C.green }]} />
              </View>
              {ohRank && (
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 5 }}>
                  <Text style={{ fontSize: 10, color: ohRank.color, fontWeight: '800' }}>{ohRank.icon} {ohRank.title}</Text>
                  {OH_RANKS.find(r => onehanded < r.threshold) ? (
                    <Text style={{ fontSize: 10, color: C.gray1 }}>
                      次まで {(OH_RANKS.find(r => onehanded < r.threshold)!.threshold - onehanded).toLocaleString()}球
                    </Text>
                  ) : <Text style={{ fontSize: 10, color: C.gold, fontWeight: '800' }}>⛳ 最高位！</Text>}
                </View>
              )}
            </View>

            {/* スコア記録ボタン */}
            <TouchableOpacity style={ts.scoreBtn} onPress={onEnterScore}>
              <Text style={ts.scoreBtnText}>📝 スコアを記録する</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* ━━━ 片手打ちカウンター ━━━ */}
          <Animated.View style={[ts.ohCard, { opacity: fadeIn, transform: [{ translateY: slideUp }], borderColor: (ohRank?.color ?? C.green) + '70' }]}>
            <View style={[ts.cardHeader, { borderBottomColor: (ohRank?.color ?? C.green) + '30' }]}>
              <Text style={[ts.cardHeaderLabel, { color: ohRank?.color ?? C.green }]}>🤚 片手打ちカウンター</Text>
              {ohRank && (
                <View style={[ts.rankPill, { borderColor: ohRank.color + '80', backgroundColor: ohRank.color + '18' }]}>
                  <Text style={[ts.rankPillText, { color: ohRank.color }]}>{ohRank.icon} {ohRank.title}</Text>
                </View>
              )}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginBottom: 10, paddingHorizontal: 18 }}>
              <Text style={[ts.ohBigNum, { color: ohRank?.color ?? C.green }]}>{onehanded.toLocaleString()}</Text>
              <Text style={{ fontSize: 14, color: C.gray1, paddingBottom: 4 }}>/ 5,000 球</Text>
            </View>
            <View style={[ts.ohTrack, { marginHorizontal: 18 }]}>
              <View style={[ts.ohFill, { width: `${ohPct}%` as any, backgroundColor: ohRank?.color ?? C.green }]} />
            </View>
            {(() => {
              const nr = OH_RANKS.find(r => onehanded < r.threshold);
              return nr
                ? <Text style={[ts.ohNextTxt, { paddingHorizontal: 18 }]}>次の称号「{nr.title}」まで あと {(nr.threshold - onehanded).toLocaleString()}球</Text>
                : <Text style={[ts.ohNextTxt, { color: C.gold, fontWeight: '800', paddingHorizontal: 18 }]}>⛳ 最高位「ゴルフ将軍」に到達！</Text>;
            })()}
            <View style={ts.ohBtnRow}>
              <TouchableOpacity style={[ts.ohBtnSub, { borderColor: (ohRank?.color ?? C.green) + '50' }]} onPress={onSubOH}>
                <Text style={{ fontSize: 15, color: C.gray1, fontWeight: '700' }}>−1</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[ts.ohBtnMain, { backgroundColor: ohRank?.color ?? C.green, shadowColor: ohRank?.color ?? C.green }]} onPress={onTapOH}>
                <Text style={ts.ohBtnMainText}>＋ 1球</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[ts.ohBtnSub, { borderColor: (ohRank?.color ?? C.green) + '50', backgroundColor: (ohRank?.color ?? C.green) + '18' }]} onPress={onTap10OH}>
                <Text style={[ts.ohBtnSubPlus, { color: ohRank?.color ?? C.green }]}>＋10</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* ━━━ 修行スタートボタン ━━━ */}
          <Animated.View style={[ts.startWrap, { opacity: fadeIn }]}>
            <TouchableOpacity style={[ts.startBtn2, { borderColor: lv.color + '80', shadowColor: lv.color }]} onPress={onStart} activeOpacity={0.8}>
              <View style={{ overflow: 'hidden', borderRadius: 16, position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
                <Animated.View style={[ts.startShimmer, { transform: [{ translateX: shimmerX }] }]} />
              </View>
              <Animated.Text style={[ts.startText, { opacity: pulse }]}>⚔️ 修行を始める</Animated.Text>
              <Text style={ts.startSubText}>TRAINING START</Text>
            </TouchableOpacity>
          </Animated.View>

        </ScrollView>
      </SafeAreaView>
    );
  }

  const ts = StyleSheet.create({
    safe: { flex: 1, backgroundColor: C.bg },
    container: { alignItems: 'center', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 48, gap: 18 },
    bgGlowTop: { position: 'absolute', width: 500, height: 500, borderRadius: 250, backgroundColor: C.gold, top: -200, left: -150 },
    bgGlowBot: { position: 'absolute', width: 400, height: 400, borderRadius: 200, backgroundColor: C.green, bottom: -100, right: -120 },

    // ヘッダー
    headerArea: { alignItems: 'center', paddingTop: 8, gap: 10 },
    gameLabel: { fontSize: 11, color: C.gold, fontWeight: '800', letterSpacing: 4 },
    mainTitle: { fontSize: 44, fontWeight: '900', color: C.cream, textAlign: 'center', lineHeight: 52, letterSpacing: 2 },
    divRow: { flexDirection: 'row', alignItems: 'center', gap: 12, width: '70%' },
    divLine: { flex: 1, height: 1, backgroundColor: C.gold, opacity: 0.5 },
    divGem: { color: C.gold, fontSize: 12 },
    catchBox: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 24, borderWidth: 1, borderColor: C.gold + '60', backgroundColor: C.gold + '12' },
    catchText: { fontSize: 13, color: C.goldLight, fontWeight: '800', letterSpacing: 0.5 },

    // プレイヤーカード
    playerCard: { width: '100%', backgroundColor: C.card, borderRadius: 20, borderWidth: 1, overflow: 'hidden',
      shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 10 },
    cardHeader: { paddingHorizontal: 18, paddingVertical: 10, borderBottomWidth: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    cardHeaderLabel: { fontSize: 10, fontWeight: '900', letterSpacing: 5 },

    // アバター
    avatarRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 16, padding: 18, paddingBottom: 14 },
    avatarCircle: { width: 72, height: 72, borderRadius: 36, borderWidth: 2.5, backgroundColor: C.card2,
      alignItems: 'center', justifyContent: 'center',
      shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.6, shadowRadius: 12, elevation: 8 },
    avatarIcon: { fontSize: 34 },
    lvBadge: { position: 'absolute', bottom: -6, left: '50%', transform: [{ translateX: -18 }],
      paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, minWidth: 36, alignItems: 'center' },
    lvBadgeText: { fontSize: 10, fontWeight: '900', color: '#000' },
    titleTag: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 5, alignSelf: 'flex-start' },
    titleTagText: { fontSize: 16, fontWeight: '900', letterSpacing: 1 },
    titleEn: { fontSize: 10, fontWeight: '700', letterSpacing: 3 },
    xpLabel: { fontSize: 10, color: C.gray1 },
    xpTrack: { height: 6, backgroundColor: C.gray2, borderRadius: 4, overflow: 'hidden' },
    xpFill: { height: '100%', borderRadius: 4 },

    // スタッツグリッド
    statsGrid: { flexDirection: 'row', gap: 10, paddingHorizontal: 18, paddingBottom: 14 },
    statCell: { flex: 1, backgroundColor: C.card2, borderRadius: 12, borderWidth: 1, padding: 12, alignItems: 'center', gap: 3 },
    statIcon: { fontSize: 20 },
    statKey: { fontSize: 10, color: C.gray1, letterSpacing: 1 },
    statBig: { fontSize: 30, fontWeight: '900', lineHeight: 34 },
    statUnit: { fontSize: 12, color: C.gray1 },

    // 片手打ちミニ
    ohMiniCard: { marginHorizontal: 18, marginBottom: 14, backgroundColor: C.card2, borderRadius: 12, borderWidth: 1, padding: 14 },
    ohMiniLabel: { fontSize: 12, fontWeight: '900', letterSpacing: 1 },
    ohMiniCount: { fontSize: 14, fontWeight: '900' },
    ohMiniTrack: { height: 8, backgroundColor: C.bg, borderRadius: 4, overflow: 'hidden' },
    ohMiniFill: { height: '100%', borderRadius: 4 },

    scoreBtn: { marginHorizontal: 18, marginBottom: 18, paddingVertical: 13, borderRadius: 10, borderWidth: 1, borderColor: C.gold + '60', backgroundColor: C.gold + '15', alignItems: 'center' },
    scoreBtnText: { fontSize: 14, color: C.goldLight, fontWeight: '800', letterSpacing: 1 },

    // 片手打ちカード
    ohCard: { width: '100%', backgroundColor: C.card, borderRadius: 20, borderWidth: 1, overflow: 'hidden' },
    rankPill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, borderWidth: 1 },
    rankPillText: { fontSize: 11, fontWeight: '900' },
    ohBigNum: { fontSize: 40, fontWeight: '900', lineHeight: 44 },
    ohTrack: { height: 10, backgroundColor: C.gray2, borderRadius: 6, overflow: 'hidden', marginHorizontal: 4 },
    ohFill: { height: '100%', borderRadius: 6 },
    ohNextTxt: { fontSize: 10, color: C.gray1, marginTop: 6, marginBottom: 14, paddingHorizontal: 4 },
    ohBtnRow: { flexDirection: 'row', gap: 10, padding: 14, paddingTop: 0 },
    ohBtnSub: { width: 60, height: 54, borderRadius: 12, borderWidth: 1, backgroundColor: C.card2, alignItems: 'center', justifyContent: 'center' },
    ohBtnSubPlus: { fontSize: 15, fontWeight: '800' },
    ohBtnMain: { flex: 1, height: 54, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
      shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 12, elevation: 8 },
    ohBtnMainText: { fontSize: 18, fontWeight: '900', color: '#000' },

    // スタートボタン
    startWrap: { width: '100%' },
    startBtn2: { width: '100%', paddingVertical: 20, borderRadius: 16, borderWidth: 1.5,
      backgroundColor: C.card, alignItems: 'center', gap: 4,
      shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 16, elevation: 10, overflow: 'hidden' },
    startShimmer: { position: 'absolute', width: 80, height: '200%', backgroundColor: 'rgba(255,255,255,0.06)', transform: [{ rotate: '20deg' }] },
    startText: { fontSize: 20, fontWeight: '900', color: C.goldLight, letterSpacing: 4 },
    startSubText: { fontSize: 10, color: C.gold, fontWeight: '700', letterSpacing: 8 },
    unifyCard: { width: '100%', backgroundColor: C.card, borderRadius: 16, borderWidth: 1, padding: 16 },
    dailyCard: { width: '100%', backgroundColor: C.card, borderRadius: 20, borderWidth: 1, overflow: 'hidden' },
    dailyHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1 },
    dailyTitle: { fontSize: 13, fontWeight: '900', letterSpacing: 1 },
    unifyTitle: { fontSize: 13, fontWeight: '900', letterSpacing: 1 },
    unifyCount: { fontSize: 28, fontWeight: '900' },
    powerCard: { width: '100%', backgroundColor: C.card, borderRadius: 20, borderWidth: 1.5, overflow: 'hidden' },
    powerHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
      paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1 },
    powerHeaderLabel: { fontSize: 13, fontWeight: '900', letterSpacing: 2 },
    powerRankBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, borderWidth: 1 },
    powerRankText: { fontSize: 11, fontWeight: '900' },
    powerNum: { fontSize: 52, fontWeight: '900', lineHeight: 56 },

  });

  // ========== MENU SCREEN ==========
  function MenuScreen({ onNavigate, onBack, onEnterScore }: any) {
    const fade = useRef(new Animated.Value(0)).current;
    const slide = useRef(new Animated.Value(60)).current;

    useEffect(() => {
      Animated.parallel([
        Animated.timing(fade, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.spring(slide, { toValue: 0, tension: 55, friction: 10, useNativeDriver: true }),
      ]).start();
    }, []);

    const MENUS = [
      { id: 'practice', icon: '⚔️', name: '修行',     desc: '球を打って経験値を稼げ',   color: C.green },
      { id: 'status',   icon: '📊', name: 'ステータス', desc: '修行者の成長を確認する',   color: C.blue },
      { id: 'titles',   icon: '👑', name: '称号',      desc: '獲得した称号とスキル',     color: C.goldLight },
      { id: 'records',  icon: '📜', name: '記録',      desc: 'クラブ別の修行記録',       color: C.purple },
      { id: 'guide',    icon: '📖', name: '学ぶ①',     desc: '片手打ちの真髄を知れ',     color: '#FF8C42' },
      { id: 'guide2',   icon: '📗', name: '学ぶ②',     desc: 'ハーフショットの真髄',      color: C.blue },
      { id: 'map',       icon: '🗾', name: '天下統一マップ', desc: '日本を制覇せよ！',     color: C.gold },
      { id: 'castlemap', icon: '🏯', name: '修行マップ',     desc: '城を攻略して将軍へ！', color: '#9B6DFF' },
      { id: 'boss',      icon: '🐉', name: 'ボス討伐',       desc: '強敵を倒して戦闘力UP！', color: '#FF4444' },
      { id: 'equipment', icon: '🎒', name: '装備',           desc: '装備で戦闘力を強化せよ', color: '#D4A017' },
      { id: 'ranking',     icon: '🏆', name: 'ランキング',  desc: '全国の猛者と戦闘力を競え',    color: '#FF8C42' },
      { id: 'achievement', icon: '🎖️', name: '実績',       desc: '挑戦の証を解除せよ',           color: '#9B6DFF' },
      { id: 'share',       icon: '📤', name: 'シェア',     desc: '戦闘力をSNSに投稿しよう',       color: '#E1306C' },
    ];

    return (
      <SafeAreaView style={ms.safe}>
        <ScrollView contentContainerStyle={ms.scrollContent} showsVerticalScrollIndicator={false}>
          <Animated.View style={{ opacity: fade, transform: [{ translateY: slide }] }}>
            <View style={ms.header}>
              <Text style={ms.headerSub}>— SELECT MENU —</Text>
              <Text style={ms.headerTitle}>修行メニュー</Text>
            </View>
            <View style={ms.grid}>
              {MENUS.map((menu, i) => (
                <TouchableOpacity key={menu.id}
                  style={[ms.card, { borderColor: menu.color + '50' }]}
                  onPress={() => onNavigate(menu.id as Screen)}
                  activeOpacity={0.75}
                >
                  <Text style={ms.cardIcon}>{menu.icon}</Text>
                  <Text style={[ms.cardName, { color: menu.color }]}>{menu.name}</Text>
                  <Text style={ms.cardDesc}>{menu.desc}</Text>
                  <View style={[ms.cardAccent, { backgroundColor: menu.color }]} />
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={[ms.scoreEntryBtn]} onPress={onEnterScore}>
              <Text style={ms.scoreEntryText}>📝 スコアを記録する（出陣）</Text>
            </TouchableOpacity>
            <TouchableOpacity style={ms.backBtn} onPress={onBack}>
              <Text style={ms.backText}>← タイトルへ戻る</Text>
            </TouchableOpacity>
            <View style={{ height: 32 }} />
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const ms = StyleSheet.create({
    safe: { flex: 1, backgroundColor: C.bg },
    scrollContent: { padding: 24, maxWidth: 720, alignSelf: 'center', width: '100%' },
    header: { alignItems: 'center', marginBottom: 28, marginTop: 12 },
    headerSub: { fontSize: 11, color: C.gold, fontWeight: '700', letterSpacing: 6 },
    headerTitle: { fontSize: 28, fontWeight: '900', color: C.cream, marginTop: 8, letterSpacing: 4 },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginBottom: 14 },
    card: { width: (Math.min(width, 720) - 62) / 2, backgroundColor: C.card, borderRadius: 22, padding: 22,
      borderWidth: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.35, shadowRadius: 14, elevation: 7, position: 'relative', overflow: 'hidden' },
    cardIcon: { fontSize: 38, marginBottom: 12 },
    cardName: { fontSize: 20, fontWeight: '900', marginBottom: 8, letterSpacing: 1 },
    cardDesc: { fontSize: 11, color: C.gray1, lineHeight: 17 },
    cardAccent: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 3, opacity: 0.7 },
    backBtn: { alignItems: 'center', paddingVertical: 16 },
    backText: { fontSize: 13, color: C.gray1, fontWeight: '600', letterSpacing: 1 },
    scoreEntryBtn: { marginBottom: 10, paddingVertical: 14, borderRadius: 10, borderWidth: 1, borderColor: C.gold + '60', backgroundColor: C.gold + '15', alignItems: 'center' },
    scoreEntryText: { fontSize: 14, color: C.goldLight, fontWeight: '800', letterSpacing: 1 },
  });

  // ========== DAILY COMPLETE MODAL ==========
  function DailyCompleteModal({ visible, onClose }: any) {
    const scale = useRef(new Animated.Value(0)).current;
    const opacity = useRef(new Animated.Value(0)).current;
    const star = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      if (visible) {
        scale.setValue(0); opacity.setValue(0); star.setValue(0);
        Animated.parallel([
          Animated.spring(scale, { toValue: 1, tension: 45, friction: 7, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }),
          Animated.loop(Animated.sequence([
            Animated.timing(star, { toValue: 1, duration: 800, useNativeDriver: true }),
            Animated.timing(star, { toValue: 0.4, duration: 800, useNativeDriver: true }),
          ])),
        ]).start();
        setTimeout(onClose, 4000);
      }
    }, [visible]);

    return (
      <Modal visible={visible} transparent>
        <Animated.View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.88)', alignItems: 'center', justifyContent: 'center', opacity }}>
          <Animated.View style={{ backgroundColor: C.card, borderRadius: 28, padding: 36, alignItems: 'center',
            width: width * 0.82, borderWidth: 2, borderColor: C.gold,
            shadowColor: C.gold, shadowOpacity: 0.6, shadowRadius: 30, elevation: 20,
            transform: [{ scale }] }}>
            <Animated.Text style={{ fontSize: 52, opacity: star }}>⭐</Animated.Text>
            <Text style={{ fontSize: 11, color: C.gold, fontWeight: '700', letterSpacing: 6, marginTop: 12 }}>— DAILY COMPLETE —</Text>
            <Text style={{ fontSize: 32, fontWeight: '900', color: C.goldLight, marginVertical: 10, textAlign: 'center' }}>
              修行完了！
            </Text>
            <View style={{ width: '100%', height: 1, backgroundColor: C.gold + '40', marginVertical: 12 }} />
            <Text style={{ fontSize: 14, color: C.cream, textAlign: 'center', lineHeight: 24, marginBottom: 8 }}>
              今日も一歩、将軍に近づいた！
            </Text>
            <View style={{ flexDirection: 'row', gap: 12, marginTop: 8 }}>
              <View style={{ backgroundColor: C.green + '20', borderRadius: 12, borderWidth: 1, borderColor: C.green + '60', paddingHorizontal: 16, paddingVertical: 10, alignItems: 'center' }}>
                <Text style={{ fontSize: 10, color: C.green, fontWeight: '700', letterSpacing: 1 }}>ボーナスEXP</Text>
                <Text style={{ fontSize: 22, fontWeight: '900', color: C.green }}>+500</Text>
              </View>
              <View style={{ backgroundColor: C.gold + '20', borderRadius: 12, borderWidth: 1, borderColor: C.gold + '60', paddingHorizontal: 16, paddingVertical: 10, alignItems: 'center' }}>
                <Text style={{ fontSize: 10, color: C.gold, fontWeight: '700', letterSpacing: 1 }}>将軍ポイント</Text>
                <Text style={{ fontSize: 22, fontWeight: '900', color: C.gold }}>+100</Text>
              </View>
            </View>
          </Animated.View>
        </Animated.View>
      </Modal>
    );
  }

  // ========== CONQUEST MODAL ==========
  function ConquestModal({ visible, region, onClose, isUnification = false }: any) {
    const scale = useRef(new Animated.Value(0)).current;
    const opacity = useRef(new Animated.Value(0)).current;
    const pulse = useRef(new Animated.Value(1)).current;
    const rotate = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      if (visible) {
        scale.setValue(0); opacity.setValue(0);
        Animated.parallel([
          Animated.spring(scale, { toValue: 1, tension: 45, friction: 7, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }),
          Animated.loop(Animated.sequence([
            Animated.timing(pulse, { toValue: 1.08, duration: 700, useNativeDriver: true }),
            Animated.timing(pulse, { toValue: 0.95, duration: 700, useNativeDriver: true }),
          ])),
          Animated.loop(Animated.timing(rotate, { toValue: 1, duration: 3000, useNativeDriver: true })),
        ]).start();
        if (!isUnification) setTimeout(onClose, 3500);
      }
    }, [visible]);

    if (!region) return null;
    const spin = rotate.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

    return (
      <Modal visible={visible} transparent>
        <Animated.View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', alignItems: 'center', justifyContent: 'center', opacity }}>
          <Animated.View style={{
            backgroundColor: C.card, borderRadius: 28, padding: 40, alignItems: 'center', width: width * 0.85,
            borderWidth: 2, borderColor: isUnification ? C.gold : (region.color ?? C.purple),
            transform: [{ scale }],
            shadowColor: isUnification ? C.gold : (region.color ?? C.purple),
            shadowOpacity: 0.6, shadowRadius: 30, elevation: 20,
          }}>
            {isUnification ? (
              <>
                <Animated.Text style={{ fontSize: 60, transform: [{ rotate: spin }] }}>⛳</Animated.Text>
                <Text style={{ fontSize: 12, color: C.gold, fontWeight: '700', letterSpacing: 6, marginTop: 16 }}>— COMPLETE —</Text>
                <Animated.Text style={{ fontSize: 38, fontWeight: '900', color: C.gold, textAlign: 'center', marginVertical: 10, transform: [{ scale: pulse }] }}>
                  天下統一！
                </Animated.Text>
                <Text style={{ fontSize: 14, color: C.cream, textAlign: 'center', lineHeight: 24 }}>全8エリアを制覇した！{'\n'}日本の頂点に立った！</Text>
                <View style={{ marginTop: 16, paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: C.gold, backgroundColor: C.gold + '20' }}>
                  <Text style={{ fontSize: 16, color: C.gold, fontWeight: '900' }}>称号獲得：ゴルフ将軍</Text>
                </View>
                <TouchableOpacity style={{ marginTop: 24, paddingVertical: 14, paddingHorizontal: 40, borderRadius: 14, backgroundColor: C.gold }} onPress={onClose}>
                  <Text style={{ fontSize: 16, fontWeight: '900', color: '#000' }}>天下を治める</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Animated.Text style={{ fontSize: 50, transform: [{ scale: pulse }] }}>{region.icon}</Animated.Text>
                <Text style={{ fontSize: 11, color: region.color, fontWeight: '700', letterSpacing: 6, marginTop: 12 }}>— CONQUERED —</Text>
                <Text style={{ fontSize: 36, fontWeight: '900', color: region.color, marginVertical: 8 }}>{region.name}</Text>
                <Text style={{ fontSize: 20, fontWeight: '900', color: C.cream }}>制圧！</Text>
                <Text style={{ fontSize: 12, color: C.gray1, marginTop: 10 }}>領地が広がった！</Text>
              </>
            )}
          </Animated.View>
        </Animated.View>
      </Modal>
    );
  }

  // ========== MAP SCREEN ==========
  function MapScreen({ exp, onBack }: any) {
    const conquered = getConqueredCount(exp);
    const isUnified = conquered >= 8;
    const fade = useRef(new Animated.Value(0)).current;
    const slide = useRef(new Animated.Value(40)).current;

    useEffect(() => {
      Animated.parallel([
        Animated.timing(fade, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(slide, { toValue: 0, tension: 50, friction: 10, useNativeDriver: true }),
      ]).start();
    }, []);

    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
        <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
          {/* ヘッダー */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: C.gold + '70', backgroundColor: C.gold + '18' }} onPress={onBack}>
              <Text style={{ fontSize: 13, color: C.goldLight, fontWeight: '800' }}>← 戻る</Text>
            </TouchableOpacity>
            <Text style={{ fontSize: 20, fontWeight: '900', color: C.cream }}>🗾 天下統一マップ</Text>
            <View style={{ width: 60 }} />
          </View>

          {/* ポイント説明カード */}
          <Animated.View style={{ opacity: fade, transform: [{ translateY: slide }], marginBottom: 14 }}>
            <View style={{ backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.gold + '40', overflow: 'hidden' }}>
              <View style={{ backgroundColor: C.gold + '18', paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.gold + '30' }}>
                <Text style={{ fontSize: 12, color: C.gold, fontWeight: '900', letterSpacing: 3 }}>⚔️ ポイントの貯め方</Text>
              </View>
              <View style={{ padding: 14, gap: 8 }}>
                {[
                  { icon: '🤚', label: '片手打ち',      val: '1球 = 1pt' },
                  { icon: '🏌️', label: 'フルショット',  val: '1球 = 1pt' },
                  { icon: '⛳', label: 'ハーフショット', val: '1球 = 1pt' },
                  { icon: '⚔️', label: 'コース出陣',    val: '1回 = 200pt' },
                  { icon: '🎯', label: 'スコア記録',    val: '100切り = 600pt〜' },
                ].map((item, i) => (
                  <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <Text style={{ fontSize: 18, width: 28 }}>{item.icon}</Text>
                    <Text style={{ flex: 1, fontSize: 13, color: C.cream, fontWeight: '700' }}>{item.label}</Text>
                    <View style={{ backgroundColor: C.gold + '20', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: C.gold + '50' }}>
                      <Text style={{ fontSize: 12, color: C.goldLight, fontWeight: '900' }}>{item.val}</Text>
                    </View>
                  </View>
                ))}
                <View style={{ marginTop: 4, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.gray2 }}>
                  <Text style={{ fontSize: 10, color: C.gray1, lineHeight: 16 }}>
                    💡 スコアボーナス例：スコア100 → +600pt｜スコア90 → +800pt｜スコア80 → +1,000pt
                  </Text>
                </View>
              </View>
            </View>
          </Animated.View>

          {/* 進捗バナー */}
          <Animated.View style={{ opacity: fade, transform: [{ translateY: slide }] }}>
            <View style={{ backgroundColor: isUnified ? C.gold + '20' : C.card, borderRadius: 16, padding: 20, marginBottom: 16,
              borderWidth: 1.5, borderColor: isUnified ? C.gold : C.purple + '50', alignItems: 'center' }}>
              <Text style={{ fontSize: 11, color: isUnified ? C.gold : C.purple, fontWeight: '700', letterSpacing: 5, marginBottom: 8 }}>
                {isUnified ? '— 天下統一達成 —' : '— CONQUEST PROGRESS —'}
              </Text>
              <Text style={{ fontSize: 48, fontWeight: '900', color: isUnified ? C.gold : C.cream }}>
                {conquered}<Text style={{ fontSize: 20, color: C.gray1 }}> / 8</Text>
              </Text>
              <Text style={{ fontSize: 13, color: isUnified ? C.gold : C.gray1, fontWeight: '800', marginTop: 4 }}>
                {isUnified ? '⛳ 日本全土を制覇！ゴルフ将軍！' : `エリア制覇`}
              </Text>
              {/* 全体進捗バー */}
              <View style={{ width: '100%', height: 10, backgroundColor: C.gray2, borderRadius: 6, overflow: 'hidden', marginTop: 12 }}>
                <View style={{ width: `${(conquered / 8) * 100}%` as any, height: '100%', borderRadius: 6, backgroundColor: isUnified ? C.gold : C.purple }} />
              </View>
            </View>

            {/* 地域リスト */}
            {REGIONS.map((region, i) => {
              const done = exp >= region.threshold;
              const isNext = !done && (i === 0 || exp >= REGIONS[i - 1].threshold);
              const prevThreshold = i === 0 ? 0 : REGIONS[i - 1].threshold;
              const rangeSize = region.threshold - prevThreshold;
              const progress = done ? 100 : Math.max(0, Math.min(((exp - prevThreshold) / rangeSize) * 100, 100));

              return (
                <View key={region.id} style={{
                  backgroundColor: done ? region.color + '18' : C.card,
                  borderRadius: 16, padding: 18, marginBottom: 12,
                  borderWidth: done ? 1.5 : 1,
                  borderColor: done ? region.color : isNext ? region.color + '60' : C.border,
                }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: done ? 0 : 10 }}>
                    <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: done ? region.color + '30' : C.card2,
                      alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: done ? region.color : C.border }}>
                      <Text style={{ fontSize: 24 }}>{region.icon}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <Text style={{ fontSize: 18, fontWeight: '900', color: done ? region.color : C.cream }}>{region.name}</Text>
                        {done && (
                          <View style={{ paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, backgroundColor: region.color, }}>
                            <Text style={{ fontSize: 10, fontWeight: '900', color: '#000' }}>制圧済み</Text>
                          </View>
                        )}
                        {isNext && !done && (
                          <View style={{ paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, borderWidth: 1, borderColor: region.color }}>
                            <Text style={{ fontSize: 10, fontWeight: '900', color: region.color }}>次の目標</Text>
                          </View>
                        )}
                      </View>
                      <Text style={{ fontSize: 10, color: C.gray1, marginTop: 2 }}>
                        {done ? `${region.threshold.toLocaleString()} pt で制圧` : `目標 ${region.threshold.toLocaleString()} pt`}
                      </Text>
                    </View>
                    <Text style={{ fontSize: 24, fontWeight: '900', color: done ? region.color : C.gray1 }}>
                      {done ? '⚔️' : isNext ? '🎯' : '🔒'}
                    </Text>
                  </View>
                  {!done && (
                    <>
                      <View style={{ height: 8, backgroundColor: C.gray2, borderRadius: 4, overflow: 'hidden', marginTop: 4 }}>
                        <View style={{ width: `${progress}%` as any, height: '100%', borderRadius: 4, backgroundColor: isNext ? region.color : C.gray1 }} />
                      </View>
                      <Text style={{ fontSize: 10, color: isNext ? region.color : C.gray1, marginTop: 4, fontWeight: isNext ? '800' : '400' }}>
                        {isNext ? `あと ${(region.threshold - exp).toLocaleString()} pt で制圧！` : `${Math.round(progress)}% 進行中`}
                      </Text>
                    </>
                  )}
                </View>
              );
            })}
            <View style={{ height: 20 }} />
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ========== CASTLE CONQUEST MODAL ==========
  function CastleConquestModal({ visible, castle, regionCount, onClose }: any) {
    const scale = useRef(new Animated.Value(0)).current;
    const opacity = useRef(new Animated.Value(0)).current;
    const pulse = useRef(new Animated.Value(1)).current;
    const shine = useRef(new Animated.Value(-width)).current;
    const powerSlide = useRef(new Animated.Value(20)).current;
    const powerOpacity = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      if (visible) {
        scale.setValue(0); opacity.setValue(0); shine.setValue(-width);
        powerSlide.setValue(20); powerOpacity.setValue(0);
        Animated.parallel([
          Animated.spring(scale, { toValue: 1, tension: 45, friction: 7, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }),
          Animated.timing(shine, { toValue: width * 2, duration: 900, delay: 300, useNativeDriver: true }),
          Animated.loop(Animated.sequence([
            Animated.timing(pulse, { toValue: 1.12, duration: 600, useNativeDriver: true }),
            Animated.timing(pulse, { toValue: 0.93, duration: 600, useNativeDriver: true }),
          ])),
        ]).start();
        Animated.parallel([
          Animated.timing(powerOpacity, { toValue: 1, duration: 400, delay: 600, useNativeDriver: true }),
          Animated.timing(powerSlide, { toValue: 0, duration: 400, delay: 600, useNativeDriver: true }),
        ]).start();
        setTimeout(onClose, 4500);
      }
    }, [visible]);

    if (!castle) return null;
    const isAll = castle.isAll ?? false;
    const accentColor = isAll ? C.gold : castle.color;

    return (
      <Modal visible={visible} transparent>
        <Animated.View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.92)', alignItems: 'center', justifyContent: 'center', opacity }}>
          <Animated.View style={{
            backgroundColor: C.card, borderRadius: 28, padding: 28, alignItems: 'center',
            width: width * 0.86, borderWidth: 2, borderColor: accentColor,
            transform: [{ scale }], overflow: 'hidden',
            shadowColor: accentColor, shadowOpacity: 0.8, shadowRadius: 30, elevation: 20,
          }}>
            {/* 光沢エフェクト */}
            <Animated.View style={{ position: 'absolute', top: 0, bottom: 0, width: 80,
              backgroundColor: 'rgba(255,255,255,0.07)', transform: [{ translateX: shine }, { skewX: '-20deg' }] }} />

            {/* ヘッダーラベル */}
            <Text style={{ fontSize: 10, color: accentColor, fontWeight: '700', letterSpacing: 6, marginBottom: 14 }}>
              {isAll ? '— ALL CONQUERED —' : '— CASTLE CONQUERED —'}
            </Text>

            {/* 城アイコン（パルス） */}
            <Animated.Text style={{ fontSize: 60, transform: [{ scale: pulse }] }}>
              {isAll ? '🏆' : castle.icon}
            </Animated.Text>

            {/* 城名 */}
            <Text style={{ fontSize: 13, color: accentColor, fontWeight: '700', letterSpacing: 4, marginTop: 12 }}>
              {isAll ? '全城制覇！' : '城攻略成功！'}
            </Text>
            <Text style={{ fontSize: 30, fontWeight: '900', color: accentColor, marginTop: 4, letterSpacing: 2, textAlign: 'center' }}>
              {isAll ? '天下統一！' : castle.name}
            </Text>
            {!isAll && <Text style={{ fontSize: 16, fontWeight: '800', color: C.cream, marginTop: 2 }}>を制覇！</Text>}

            <View style={{ width: '80%', height: 1, backgroundColor: accentColor + '40', marginVertical: 14 }} />

            {/* ステータス更新バッジ（アニメ） */}
            <Animated.View style={{ width: '100%', gap: 8, opacity: powerOpacity, transform: [{ translateY: powerSlide }] }}>
              {/* 戦闘力増加 */}
              {(castle.powerBonus ?? 0) > 0 && (
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                  backgroundColor: accentColor + '18', borderRadius: 12, borderWidth: 1, borderColor: accentColor + '50',
                  paddingHorizontal: 14, paddingVertical: 8 }}>
                  <Text style={{ fontSize: 13, color: C.cream, fontWeight: '700' }}>⚡ 戦闘力</Text>
                  <Text style={{ fontSize: 18, fontWeight: '900', color: accentColor }}>+{castle.powerBonus}</Text>
                </View>
              )}

              {/* 称号UP */}
              {castle.titleChanged && (
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                  backgroundColor: C.purple + '18', borderRadius: 12, borderWidth: 1, borderColor: C.purple + '50',
                  paddingHorizontal: 14, paddingVertical: 8 }}>
                  <Text style={{ fontSize: 13, color: C.cream, fontWeight: '700' }}>👑 称号UP</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Text style={{ fontSize: 11, color: C.gray1 }}>{castle.prevTitle?.title}</Text>
                    <Text style={{ fontSize: 11, color: C.purple }}>→</Text>
                    <Text style={{ fontSize: 13, fontWeight: '900', color: castle.newTitle?.color ?? C.purple }}>
                      {castle.newTitle?.icon} {castle.newTitle?.title}
                    </Text>
                  </View>
                </View>
              )}

              {/* 天下統一進捗 */}
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                backgroundColor: C.card2, borderRadius: 12, borderWidth: 1, borderColor: C.border,
                paddingHorizontal: 14, paddingVertical: 8 }}>
                <Text style={{ fontSize: 13, color: C.cream, fontWeight: '700' }}>🗾 天下統一</Text>
                <Text style={{ fontSize: 15, fontWeight: '900', color: isAll ? C.gold : C.purple }}>
                  {regionCount ?? 0}<Text style={{ fontSize: 10, color: C.gray1 }}> / 8 エリア</Text>
                </Text>
              </View>
            </Animated.View>

            {isAll && (
              <View style={{ marginTop: 14, paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20,
                borderWidth: 1, borderColor: C.gold, backgroundColor: C.gold + '20' }}>
                <Text style={{ fontSize: 14, color: C.gold, fontWeight: '900', letterSpacing: 1 }}>⛳ 称号「ゴルフ将軍」獲得！</Text>
              </View>
            )}
          </Animated.View>
        </Animated.View>
      </Modal>
    );
  }

  // ========== CASTLE MAP SCREEN ==========
  function CastleMapScreen({ practiceTotal, onBack }: any) {
    const fade = useRef(new Animated.Value(0)).current;
    const slide = useRef(new Animated.Value(40)).current;
    useEffect(() => {
      Animated.parallel([
        Animated.timing(fade, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(slide, { toValue: 0, tension: 50, friction: 10, useNativeDriver: true }),
      ]).start();
    }, []);
    const conqueredCount = getConqueredCastleCount(practiceTotal);
    const allCleared = conqueredCount >= CASTLES.length;

    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
        <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
          {/* ヘッダー */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: C.gold + '70', backgroundColor: C.gold + '18' }} onPress={onBack}>
              <Text style={{ fontSize: 13, color: C.goldLight, fontWeight: '800' }}>← 戻る</Text>
            </TouchableOpacity>
            <Text style={{ fontSize: 20, fontWeight: '900', color: C.cream }}>🏯 修行マップ</Text>
            <View style={{ width: 60 }} />
          </View>

          {/* 進捗バナー */}
          <Animated.View style={{ opacity: fade, transform: [{ translateY: slide }], marginBottom: 16 }}>
            <View style={{ backgroundColor: allCleared ? C.gold + '20' : C.card, borderRadius: 16, padding: 20,
              borderWidth: 1.5, borderColor: allCleared ? C.gold : C.purple + '50', alignItems: 'center' }}>
              <Text style={{ fontSize: 11, fontWeight: '700', letterSpacing: 5, marginBottom: 8,
                color: allCleared ? C.gold : C.purple }}>
                {allCleared ? '— 全城制覇 —' : '— CASTLE PROGRESS —'}
              </Text>
              <Text style={{ fontSize: 52, fontWeight: '900', color: allCleared ? C.gold : C.cream }}>
                {conqueredCount}<Text style={{ fontSize: 20, color: C.gray1 }}> / 5</Text>
              </Text>
              <Text style={{ fontSize: 13, fontWeight: '800', marginTop: 4,
                color: allCleared ? C.gold : C.gray1 }}>
                {allCleared ? '⛳ 全城を攻略！将軍の剣に輝く！' : '城を攻略して将軍を目指せ！'}
              </Text>
              <View style={{ width: '100%', height: 10, backgroundColor: C.gray2, borderRadius: 6, overflow: 'hidden', marginTop: 12 }}>
                <View style={{ width: `${(conqueredCount / 5) * 100}%` as any, height: '100%', borderRadius: 6,
                  backgroundColor: allCleared ? C.gold : C.purple }} />
              </View>
              <Text style={{ fontSize: 11, color: C.gray1, marginTop: 8 }}>
                修行ポイント（総打球数）: {practiceTotal.toLocaleString()} 球
              </Text>
            </View>
          </Animated.View>

          {/* 城リスト */}
          <Animated.View style={{ opacity: fade, transform: [{ translateY: slide }] }}>
            {CASTLES.map((castle, i) => {
              const done = practiceTotal >= castle.threshold;
              const isNext = !done && (i === 0 || practiceTotal >= CASTLES[i - 1].threshold);
              const prevThreshold = i === 0 ? 0 : CASTLES[i - 1].threshold;
              const rangeSize = castle.threshold - prevThreshold;
              const progress = done ? 100 : Math.max(0, Math.min(((practiceTotal - prevThreshold) / rangeSize) * 100, 100));
              return (
                <View key={castle.id}>
                  {/* 城間の道 */}
                  {i > 0 && (
                    <View style={{ alignItems: 'center', marginVertical: 2 }}>
                      <Text style={{ fontSize: 18, color: done ? castle.color : C.gray1, opacity: done ? 0.7 : 0.25 }}>↓</Text>
                    </View>
                  )}
                  <View style={{
                    backgroundColor: done ? castle.color + '15' : C.card, borderRadius: 18, padding: 20, marginBottom: 2,
                    borderWidth: done ? 2 : 1, borderColor: done ? castle.color : isNext ? castle.color + '60' : C.border,
                  }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: done ? 0 : 12 }}>
                      <View style={{ width: 60, height: 60, borderRadius: 16, alignItems: 'center', justifyContent: 'center',
                        backgroundColor: done ? castle.color + '30' : C.card2, borderWidth: 1.5,
                        borderColor: done ? castle.color : C.border,
                        shadowColor: done ? castle.color : 'transparent', shadowOpacity: done ? 0.6 : 0, shadowRadius: 8, elevation: done ? 4 : 0 }}>
                        <Text style={{ fontSize: 30 }}>{done ? castle.icon : isNext ? castle.icon : '🔒'}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <Text style={{ fontSize: 18, fontWeight: '900', color: done ? castle.color : C.cream }}>{castle.name}</Text>
                          {done && (
                            <View style={{ paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, backgroundColor: castle.color }}>
                              <Text style={{ fontSize: 10, fontWeight: '900', color: '#000' }}>攻略済み</Text>
                            </View>
                          )}
                          {isNext && !done && (
                            <View style={{ paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, borderWidth: 1, borderColor: castle.color }}>
                              <Text style={{ fontSize: 10, fontWeight: '900', color: castle.color }}>⚔️ 攻略中</Text>
                            </View>
                          )}
                          {!done && !isNext && (
                            <View style={{ paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, borderWidth: 1, borderColor: C.gray2 }}>
                              <Text style={{ fontSize: 10, color: C.gray1 }}>未解放</Text>
                            </View>
                          )}
                        </View>
                        <Text style={{ fontSize: 10, color: C.gray1, marginTop: 3 }}>
                          {done ? `✓ ${castle.threshold.toLocaleString()} 球で攻略` : `目標 ${castle.threshold.toLocaleString()} 打球`}
                        </Text>
                        <Text style={{ fontSize: 10, color: C.gray1 + '80' }}>{castle.en}</Text>
                      </View>
                      <Text style={{ fontSize: 26 }}>{done ? '⚔️' : isNext ? '🎯' : '🔒'}</Text>
                    </View>
                    {!done && (
                      <>
                        <View style={{ height: 10, backgroundColor: C.gray2, borderRadius: 6, overflow: 'hidden' }}>
                          <View style={{ width: `${progress}%` as any, height: '100%', borderRadius: 6,
                            backgroundColor: isNext ? castle.color : C.gray1 + '50' }} />
                        </View>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 5 }}>
                          <Text style={{ fontSize: 11, fontWeight: isNext ? '800' : '400',
                            color: isNext ? castle.color : C.gray1 }}>
                            {isNext ? `あと ${(castle.threshold - practiceTotal).toLocaleString()} 球で攻略！` : `${Math.round(progress)}% 進行中`}
                          </Text>
                          <Text style={{ fontSize: 11, color: C.gray1 }}>{Math.round(progress)}%</Text>
                        </View>
                      </>
                    )}
                  </View>
                </View>
              );
            })}
            <View style={{ height: 24 }} />
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ========== BOSS DEFEAT MODAL ==========
  function BossDefeatModal({ visible, boss, castleTitle, regionCount, droppedEquipment, onClose }: any) {
    const scale = useRef(new Animated.Value(0)).current;
    const opacity = useRef(new Animated.Value(0)).current;
    const pulse = useRef(new Animated.Value(0.3)).current;
    const shine = useRef(new Animated.Value(-width)).current;

    useEffect(() => {
      if (visible && boss) {
        scale.setValue(0); opacity.setValue(0); shine.setValue(-width);
        Animated.parallel([
          Animated.spring(scale, { toValue: 1, tension: 45, friction: 6, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }),
          Animated.timing(shine, { toValue: width * 2, duration: 900, delay: 400, useNativeDriver: true }),
          Animated.loop(Animated.sequence([
            Animated.timing(pulse, { toValue: 1, duration: boss.isFinal ? 500 : 800, useNativeDriver: true }),
            Animated.timing(pulse, { toValue: 0.3, duration: boss.isFinal ? 500 : 800, useNativeDriver: true }),
          ])),
        ]).start();
        const timer = setTimeout(onClose, 5000);
        return () => clearTimeout(timer);
      }
    }, [visible]);

    if (!boss) return null;
    const tier = BOSS_TIERS.find(t => t.id === boss.tier)!;
    const accentColor = boss.isFinal ? '#FF4444' : boss.color;
    return (
      <Modal visible={visible} transparent animationType="none">
        <Animated.View style={[bdm.overlay, { opacity, backgroundColor: boss.isFinal ? 'rgba(80,0,0,0.97)' : 'rgba(0,0,0,0.95)' }]}>
          <Animated.View style={[bdm.card, { transform: [{ scale }], borderColor: accentColor }]}>
            <Animated.View style={[bdm.shineBar, { transform: [{ translateX: shine }] }]} />
            {/* Header */}
            <Animated.Text style={[bdm.spark, { opacity: pulse, color: accentColor }]}>
              {boss.isFinal ? '✦ 天下無双 ✦' : '— BOSS DEFEAT —'}
            </Animated.Text>
            <View style={[bdm.tierBadge, { backgroundColor: tier.color + '30', borderColor: tier.color + '80' }]}>
              <Text style={[bdm.tierText, { color: tier.color }]}>{tier.icon} {tier.name}ボス</Text>
            </View>
            {/* Boss icon */}
            <Animated.Text style={[bdm.bossIcon, { opacity: pulse }]}>{boss.icon}</Animated.Text>
            <Text style={[bdm.bossName, { color: accentColor }]}>「{boss.name}」討伐！</Text>
            {boss.isFinal && (
              <View style={bdm.finalBanner}>
                <Text style={bdm.finalText}>⚔️ 全ボス制覇 ⚔️</Text>
                <Text style={bdm.finalSub}>伝説の境地に達した</Text>
              </View>
            )}
            <View style={[bdm.divider, { backgroundColor: accentColor }]} />
            {/* Reward */}
            <View style={{ width: '100%', gap: 8 }}>
              <View style={[bdm.rewardBadge, { backgroundColor: accentColor + '20', borderColor: accentColor + '60' }]}>
                <Text style={[bdm.rewardText, { color: accentColor }]}>⚡ 戦闘力 +{boss.reward.toLocaleString()}</Text>
              </View>
              {castleTitle && (
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                  backgroundColor: (castleTitle.color ?? C.gold) + '18', borderRadius: 12, borderWidth: 1,
                  borderColor: (castleTitle.color ?? C.gold) + '50', paddingHorizontal: 14, paddingVertical: 8 }}>
                  <Text style={{ fontSize: 13, color: C.cream, fontWeight: '700' }}>👑 現在の称号</Text>
                  <Text style={{ fontSize: 13, fontWeight: '900', color: castleTitle.color ?? C.gold }}>
                    {castleTitle.icon} {castleTitle.title}
                  </Text>
                </View>
              )}
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                backgroundColor: C.card2, borderRadius: 12, borderWidth: 1, borderColor: C.border,
                paddingHorizontal: 14, paddingVertical: 8 }}>
                <Text style={{ fontSize: 13, color: C.cream, fontWeight: '700' }}>🗾 天下統一</Text>
                <Text style={{ fontSize: 15, fontWeight: '900', color: C.purple }}>
                  {regionCount ?? 0}<Text style={{ fontSize: 10, color: C.gray1 }}> / 8 エリア</Text>
                </Text>
              </View>
            </View>
            {/* Equipment drop */}
            {droppedEquipment && (() => {
              const rar = RARITY[droppedEquipment.rarity as RarityKey];
              return (
                <View style={{ width: '100%', marginTop: 0 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <Text style={{ fontSize: 10, color: C.gray1, letterSpacing: 2 }}>🎁 装備ドロップ</Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10,
                    backgroundColor: rar.bg, borderRadius: 12, borderWidth: 1.5, borderColor: rar.color,
                    paddingHorizontal: 14, paddingVertical: 10 }}>
                    <Text style={{ fontSize: 30 }}>{droppedEquipment.icon}</Text>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                        <View style={{ backgroundColor: rar.color + '30', borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2, borderWidth: 1, borderColor: rar.color }}>
                          <Text style={{ fontSize: 9, fontWeight: '900', color: rar.color }}>{rar.label}</Text>
                        </View>
                        <Text style={{ fontSize: 13, fontWeight: '900', color: rar.color }}>{droppedEquipment.name}</Text>
                      </View>
                      <Text style={{ fontSize: 10, color: C.gray1 }}>{droppedEquipment.desc}</Text>
                    </View>
                    <Text style={{ fontSize: 13, fontWeight: '900', color: rar.color }}>+{droppedEquipment.power.toLocaleString()}</Text>
                  </View>
                </View>
              );
            })()}
            <Text style={bdm.rewardSub}>報酬を獲得した</Text>
            <TouchableOpacity style={[bdm.closeBtn, { borderColor: accentColor }]} onPress={onClose}>
              <Text style={[bdm.closeBtnText, { color: accentColor }]}>
                {boss.isFinal ? '天下を統べよ' : '修行を続ける'}
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>
      </Modal>
    );
  }

  const bdm = StyleSheet.create({
    overlay: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    card: { backgroundColor: C.card, borderRadius: 16, padding: 24, alignItems: 'center',
      width: width * 0.88, borderWidth: 2, shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 1, shadowRadius: 40, elevation: 30, overflow: 'hidden' },
    shineBar: { position: 'absolute', top: 0, bottom: 0, width: 60,
      backgroundColor: 'rgba(255,255,255,0.06)', transform: [{ skewX: '-20deg' }] },
    spark: { fontSize: 11, fontWeight: '900', letterSpacing: 6, marginBottom: 10 },
    tierBadge: { paddingHorizontal: 14, paddingVertical: 4, borderRadius: 14, borderWidth: 1, marginBottom: 12 },
    tierText: { fontSize: 11, fontWeight: '800', letterSpacing: 2 },
    bossIcon: { fontSize: 56, marginBottom: 8 },
    bossName: { fontSize: 22, fontWeight: '900', letterSpacing: 1, marginBottom: 8, textAlign: 'center' },
    finalBanner: { backgroundColor: '#FF444420', borderRadius: 10, paddingVertical: 8, paddingHorizontal: 16,
      marginBottom: 8, borderWidth: 1, borderColor: '#FF444470', alignItems: 'center' },
    finalText: { fontSize: 16, fontWeight: '900', color: '#FF6666', letterSpacing: 4 },
    finalSub: { fontSize: 10, color: '#FF9999', marginTop: 3, letterSpacing: 1 },
    divider: { height: 1, width: 50, marginVertical: 12, opacity: 0.5 },
    rewardBadge: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 16, borderWidth: 1 },
    rewardText: { fontSize: 17, fontWeight: '900', letterSpacing: 1 },
    rewardSub: { fontSize: 11, color: C.gray1, marginTop: 6, marginBottom: 16 },
    closeBtn: { marginTop: 4, paddingHorizontal: 36, paddingVertical: 12, borderRadius: 2, borderWidth: 1 },
    closeBtnText: { fontSize: 13, fontWeight: '900', letterSpacing: 3 },
  });

  // ========== GRAND FINALE MODAL ==========
  function GrandFinaleModal({ visible, type, onClose }: { visible: boolean; type: 'castle' | 'boss' | null; onClose: () => void }) {
    const scale = useRef(new Animated.Value(0)).current;
    const opacity = useRef(new Animated.Value(0)).current;
    const pulse = useRef(new Animated.Value(0.5)).current;
    const rotate = useRef(new Animated.Value(0)).current;
    const shine = useRef(new Animated.Value(-width)).current;

    useEffect(() => {
      if (visible) {
        scale.setValue(0); opacity.setValue(0); rotate.setValue(0); shine.setValue(-width);
        Animated.parallel([
          Animated.spring(scale, { toValue: 1, tension: 40, friction: 6, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.timing(shine, { toValue: width * 2, duration: 1200, delay: 600, useNativeDriver: true }),
          Animated.loop(Animated.sequence([
            Animated.timing(pulse, { toValue: 1, duration: 600, useNativeDriver: true }),
            Animated.timing(pulse, { toValue: 0.5, duration: 600, useNativeDriver: true }),
          ])),
          Animated.loop(Animated.timing(rotate, { toValue: 1, duration: 8000, useNativeDriver: true })),
        ]).start();
      }
    }, [visible]);

    const spin = rotate.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
    const isBoss = type === 'boss';
    const bgColor = isBoss ? 'rgba(60,0,0,0.97)' : 'rgba(30,20,0,0.97)';
    const accent = isBoss ? '#FF4444' : C.gold;
    const label = isBoss ? '— 最終ボス討伐 —' : '— 全城制覇 —';
    const sub = isBoss ? '伝説のゴルファー、その名は…' : '天下の城をすべて制した！';

    return (
      <Modal visible={visible} transparent animationType="none">
        <Animated.View style={{ flex: 1, backgroundColor: bgColor, alignItems: 'center', justifyContent: 'center', opacity }}>
          {/* 回転リング */}
          <Animated.View style={{ position: 'absolute', width: width * 1.4, height: width * 1.4,
            borderRadius: width * 0.7, borderWidth: 1, borderColor: accent + '25',
            transform: [{ rotate: spin }] }} />
          <Animated.View style={{ position: 'absolute', width: width * 1.1, height: width * 1.1,
            borderRadius: width * 0.55, borderWidth: 1, borderColor: accent + '35',
            transform: [{ rotate: spin }] }} />

          <Animated.View style={{ backgroundColor: '#0A0805', borderRadius: 8, padding: 40, alignItems: 'center',
            width: width * 0.88, borderWidth: 2.5, borderColor: accent,
            transform: [{ scale }], overflow: 'hidden',
            shadowColor: accent, shadowOpacity: 1, shadowRadius: 50, elevation: 40 }}>
            {/* 光沢 */}
            <Animated.View style={{ position: 'absolute', top: 0, bottom: 0, width: 80,
              backgroundColor: 'rgba(255,255,255,0.05)', transform: [{ translateX: shine }, { skewX: '-20deg' }] }} />

            <Text style={{ fontSize: 11, color: accent, fontWeight: '900', letterSpacing: 8, marginBottom: 20 }}>
              {label}
            </Text>

            {/* トロフィー */}
            <Animated.Text style={{ fontSize: 88, transform: [{ scale: pulse }] }}>
              {isBoss ? '👑' : '🏆'}
            </Animated.Text>

            <View style={{ marginTop: 20, marginBottom: 8, alignItems: 'center' }}>
              <Text style={{ fontSize: 11, color: accent + 'AA', letterSpacing: 6, marginBottom: 10 }}>
                ✦ GOLF SHOGUN ✦
              </Text>
              <Text style={{ fontSize: 36, fontWeight: '900', color: accent, letterSpacing: 4, textAlign: 'center' }}>
                天下無双！
              </Text>
              <Text style={{ fontSize: 22, fontWeight: '900', color: C.cream, marginTop: 6, letterSpacing: 2, textAlign: 'center' }}>
                🏌️ ゴルフ将軍 🏌️
              </Text>
            </View>

            <View style={{ width: 80, height: 1.5, backgroundColor: accent, opacity: 0.6, marginVertical: 20 }} />

            <Text style={{ fontSize: 14, color: C.cream, textAlign: 'center', lineHeight: 24, marginBottom: 28 }}>
              {sub}{'\n'}
              <Text style={{ color: accent, fontWeight: '900' }}>その名は——ゴルフ将軍。</Text>
            </Text>

            <TouchableOpacity style={{ paddingHorizontal: 48, paddingVertical: 16, borderRadius: 2,
              borderWidth: 2, borderColor: accent, backgroundColor: accent + '20' }} onPress={onClose}>
              <Text style={{ fontSize: 15, fontWeight: '900', color: accent, letterSpacing: 4 }}>天下を統べよ</Text>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>
      </Modal>
    );
  }

  // ========== BOSS SCREEN ==========
  function BossScreen({ bossProgress, onBack }: any) {
    const [activeTier, setActiveTier] = useState('beginner');
    const fade = useRef(new Animated.Value(0)).current;
    const slide = useRef(new Animated.Value(40)).current;

    useEffect(() => {
      Animated.parallel([
        Animated.timing(fade, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(slide, { toValue: 0, tension: 50, friction: 10, useNativeDriver: true }),
      ]).start();
    }, []);

    const defeatedIds: string[] = bossProgress?.defeatedIds ?? [];
    const currentDmg: number = bossProgress?.currentDmg ?? 0;
    const activeBoss = BOSSES.find(b => !defeatedIds.includes(b.id)) ?? null;
    const defeatedCount = defeatedIds.length;
    const tier = BOSS_TIERS.find(t => t.id === activeTier)!;
    const tierBosses = BOSSES.filter(b => b.tier === activeTier);

    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
        <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
          {/* ヘッダー */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8,
              borderRadius: 20, borderWidth: 1, borderColor: C.gold + '70', backgroundColor: C.gold + '18' }} onPress={onBack}>
              <Text style={{ fontSize: 13, color: C.goldLight, fontWeight: '800' }}>← 戻る</Text>
            </TouchableOpacity>
            <Text style={{ fontSize: 20, fontWeight: '900', color: C.cream }}>🐉 ボス討伐</Text>
            <View style={{ width: 60 }} />
          </View>

          {/* 進捗バナー */}
          <Animated.View style={{ opacity: fade, transform: [{ translateY: slide }], marginBottom: 16 }}>
            <View style={{ backgroundColor: defeatedCount >= 20 ? '#FF444420' : C.card, borderRadius: 16, padding: 20,
              borderWidth: 1.5, borderColor: defeatedCount >= 20 ? '#FF4444' : C.border, alignItems: 'center' }}>
              <Text style={{ fontSize: 11, fontWeight: '700', letterSpacing: 5, marginBottom: 8,
                color: defeatedCount >= 20 ? '#FF4444' : C.gray1 }}>
                {defeatedCount >= 20 ? '— 全ボス討伐 —' : '— BOSS PROGRESS —'}
              </Text>
              <Text style={{ fontSize: 48, fontWeight: '900', color: defeatedCount >= 20 ? '#FF4444' : C.cream }}>
                {defeatedCount}<Text style={{ fontSize: 18, color: C.gray1 }}> / 20</Text>
              </Text>
              {activeBoss && (
                <View style={{ marginTop: 8, alignItems: 'center' }}>
                  <Text style={{ fontSize: 12, color: C.gray1, marginBottom: 4 }}>現在の相手</Text>
                  <Text style={{ fontSize: 16, fontWeight: '900', color: activeBoss.color }}>{activeBoss.icon} {activeBoss.name}</Text>
                  <View style={{ width: width - 80, height: 10, backgroundColor: C.gray2, borderRadius: 6, overflow: 'hidden', marginTop: 8 }}>
                    <View style={{ width: `${Math.min((currentDmg / activeBoss.hp) * 100, 100)}%` as any,
                      height: '100%', borderRadius: 6, backgroundColor: activeBoss.color }} />
                  </View>
                  <Text style={{ fontSize: 11, color: C.gray1, marginTop: 4 }}>
                    {currentDmg.toLocaleString()} / {activeBoss.hp.toLocaleString()} ダメージ
                  </Text>
                </View>
              )}
              {!activeBoss && (
                <Text style={{ fontSize: 14, fontWeight: '900', color: '#FF4444', marginTop: 8 }}>
                  👑 全ボスを討伐！天下無双！
                </Text>
              )}
            </View>
          </Animated.View>

          {/* 階層タブ */}
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
            {BOSS_TIERS.map(t => {
              const tBosses = BOSSES.filter(b => b.tier === t.id);
              const tDefeated = tBosses.filter(b => defeatedIds.includes(b.id)).length;
              const isActive = activeTier === t.id;
              return (
                <TouchableOpacity key={t.id}
                  style={{ flex: 1, paddingVertical: 10, borderRadius: 12, borderWidth: 1.5,
                    borderColor: isActive ? t.color : t.color + '40',
                    backgroundColor: isActive ? t.color + '25' : C.card, alignItems: 'center' }}
                  onPress={() => setActiveTier(t.id)}>
                  <Text style={{ fontSize: 16 }}>{t.icon}</Text>
                  <Text style={{ fontSize: 11, fontWeight: '900', color: isActive ? t.color : C.gray1 }}>{t.name}</Text>
                  <Text style={{ fontSize: 10, color: isActive ? t.color : C.gray1 + '80' }}>{tDefeated}/5</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* ボスリスト */}
          <Animated.View style={{ opacity: fade }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
              <Text style={{ fontSize: 16 }}>{tier.icon}</Text>
              <Text style={{ fontSize: 16, fontWeight: '900', color: tier.color, marginLeft: 6 }}>{tier.name}ボス</Text>
            </View>
            {tierBosses.map((boss, i) => {
              const isDefeated = defeatedIds.includes(boss.id);
              const isCurrentBoss = activeBoss?.id === boss.id;
              const isLocked = !isDefeated && !isCurrentBoss;
              const progress = isCurrentBoss ? Math.min((currentDmg / boss.hp) * 100, 100) : isDefeated ? 100 : 0;
              return (
                <View key={boss.id} style={{
                  backgroundColor: isDefeated ? boss.color + '15' : isCurrentBoss ? boss.color + '10' : C.card,
                  borderRadius: 14, padding: 16, marginBottom: 10, borderWidth: isCurrentBoss ? 2 : 1.5,
                  borderColor: isDefeated ? boss.color + '70' : isCurrentBoss ? boss.color : C.border,
                  opacity: isLocked ? 0.38 : 1,
                  shadowColor: isCurrentBoss ? boss.color : 'transparent',
                  shadowOpacity: isCurrentBoss ? 0.4 : 0, shadowRadius: 8, elevation: isCurrentBoss ? 4 : 0 }}>
                  {/* アクティブバナー */}
                  {isCurrentBoss && (
                    <View style={{ backgroundColor: boss.color + '30', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3,
                      alignSelf: 'flex-start', marginBottom: 10, borderWidth: 1, borderColor: boss.color + '60' }}>
                      <Text style={{ fontSize: 10, fontWeight: '900', color: boss.color, letterSpacing: 2 }}>⚔️ 討伐中</Text>
                    </View>
                  )}
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: isCurrentBoss ? 10 : 0 }}>
                    <Text style={{ fontSize: 30, marginRight: 12 }}>
                      {isDefeated ? '✅' : isCurrentBoss ? boss.icon : '🔒'}
                    </Text>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Text style={{ fontSize: 14, fontWeight: '900',
                          color: isDefeated ? boss.color : isCurrentBoss ? boss.color : C.gray1 }}>
                          {boss.name}
                        </Text>
                        {boss.isFinal && (
                          <View style={{ backgroundColor: '#FF444430', borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2, borderWidth: 1, borderColor: '#FF444460' }}>
                            <Text style={{ fontSize: 9, color: '#FF4444', fontWeight: '900' }}>FINAL</Text>
                          </View>
                        )}
                      </View>
                      <Text style={{ fontSize: 11, color: C.gray1, marginTop: 2 }}>
                        HP: {boss.hp.toLocaleString()} │ ⚡+{boss.reward.toLocaleString()}
                      </Text>
                    </View>
                    {isDefeated && (
                      <View style={{ backgroundColor: boss.color + '25', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4,
                        borderWidth: 1, borderColor: boss.color + '60' }}>
                        <Text style={{ fontSize: 11, fontWeight: '900', color: boss.color }}>討伐済✓</Text>
                      </View>
                    )}
                  </View>
                  {isCurrentBoss && (
                    <>
                      <View style={{ height: 12, backgroundColor: C.gray2, borderRadius: 6, overflow: 'hidden' }}>
                        <View style={{ width: `${progress}%` as any, height: '100%', borderRadius: 6,
                          backgroundColor: boss.color, shadowColor: boss.color, shadowOpacity: 0.7, shadowRadius: 4 }} />
                      </View>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 5 }}>
                        <Text style={{ fontSize: 12, color: boss.color, fontWeight: '900' }}>
                          {Math.round(progress)}% 討伐
                        </Text>
                        <Text style={{ fontSize: 11, color: C.gray1 }}>
                          残り {(boss.hp - currentDmg).toLocaleString()} ダメージ
                        </Text>
                      </View>
                    </>
                  )}
                </View>
              );
            })}
          </Animated.View>

          {/* ダメージ解説 */}
          <View style={{ backgroundColor: C.card2, borderRadius: 12, padding: 16, marginTop: 8,
            borderWidth: 1, borderColor: C.border }}>
            <Text style={{ fontSize: 12, fontWeight: '800', color: C.gold, marginBottom: 10, letterSpacing: 2 }}>
              ⚔️ ダメージ計算
            </Text>
            {[
              { icon: '🤚', name: '片手打ち', dmg: 1 },
              { icon: '⛳', name: 'ハーフ',   dmg: 2 },
              { icon: '🏌️', name: 'フル',    dmg: 3 },
              { icon: '🗾', name: '出陣',    dmg: 50 },
            ].map(item => (
              <View key={item.name} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                <Text style={{ fontSize: 14, width: 26 }}>{item.icon}</Text>
                <Text style={{ fontSize: 12, color: C.cream, flex: 1 }}>{item.name}</Text>
                <Text style={{ fontSize: 12, fontWeight: '900', color: C.gold }}>1打につき -{item.dmg}</Text>
              </View>
            ))}
          </View>

          <View style={{ height: 32 }} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ========== ACHIEVEMENT UNLOCK MODAL ==========
  function AchievementUnlockModal({ visible, achievement, onClose }: any) {
    const scale = useRef(new Animated.Value(0)).current;
    const opacity = useRef(new Animated.Value(0)).current;
    const shine = useRef(new Animated.Value(-width)).current;
    const pulse = useRef(new Animated.Value(0.6)).current;

    useEffect(() => {
      if (visible && achievement) {
        scale.setValue(0); opacity.setValue(0); shine.setValue(-width);
        Animated.parallel([
          Animated.spring(scale, { toValue: 1, tension: 45, friction: 6, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }),
          Animated.timing(shine, { toValue: width * 2, duration: 900, delay: 300, useNativeDriver: true }),
          Animated.loop(Animated.sequence([
            Animated.timing(pulse, { toValue: 1, duration: 600, useNativeDriver: true }),
            Animated.timing(pulse, { toValue: 0.6, duration: 600, useNativeDriver: true }),
          ])),
        ]).start();
        const timer = setTimeout(onClose, 3000);
        return () => clearTimeout(timer);
      }
    }, [visible]);

    if (!achievement) return null;
    return (
      <Modal visible={visible} transparent animationType="none">
        <Animated.View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.88)', alignItems: 'center',
          justifyContent: 'center', opacity }}>
          <Animated.View style={{ backgroundColor: C.card, borderRadius: 16, padding: 28,
            alignItems: 'center', width: width * 0.84, borderWidth: 2,
            borderColor: achievement.color, overflow: 'hidden',
            shadowColor: achievement.color, shadowOpacity: 0.8, shadowRadius: 30, elevation: 20,
            transform: [{ scale }] }}>
            <Animated.View style={{ position: 'absolute', top: 0, bottom: 0, width: 60,
              backgroundColor: 'rgba(255,255,255,0.06)', transform: [{ translateX: shine }, { skewX: '-20deg' }] }} />
            <Text style={{ fontSize: 10, fontWeight: '900', color: achievement.color,
              letterSpacing: 6, marginBottom: 14 }}>— 実績解除 —</Text>
            <Animated.Text style={{ fontSize: 64, transform: [{ scale: pulse }], marginBottom: 10 }}>
              {achievement.icon}
            </Animated.Text>
            <Text style={{ fontSize: 22, fontWeight: '900', color: achievement.color,
              letterSpacing: 2, marginBottom: 6, textAlign: 'center' }}>
              {achievement.name}
            </Text>
            <View style={{ width: 50, height: 1, backgroundColor: achievement.color, opacity: 0.5, marginVertical: 12 }} />
            <Text style={{ fontSize: 13, color: C.cream, textAlign: 'center', lineHeight: 22 }}>
              {achievement.desc}
            </Text>
            <View style={{ marginTop: 14, paddingHorizontal: 16, paddingVertical: 6, borderRadius: 12,
              backgroundColor: achievement.color + '20', borderWidth: 1, borderColor: achievement.color + '60' }}>
              <Text style={{ fontSize: 10, color: achievement.color, fontWeight: '800', letterSpacing: 1 }}>
                🏆 ACHIEVEMENT UNLOCKED
              </Text>
            </View>
          </Animated.View>
        </Animated.View>
      </Modal>
    );
  }

  // ========== ACHIEVEMENT SCREEN ==========
  function AchievementScreen({ unlockedIds, stats, onBack }: any) {
    const [activeCategory, setActiveCategory] = useState('all');
    const fade = useRef(new Animated.Value(0)).current;
    const slide = useRef(new Animated.Value(40)).current;
    useEffect(() => {
      Animated.parallel([
        Animated.timing(fade, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(slide, { toValue: 0, tension: 50, friction: 10, useNativeDriver: true }),
      ]).start();
    }, []);

    const categories = [
      { id: 'all',     label: '全て',  icon: '🏆' },
      { id: 'practice',label: '修行',  icon: '⚔️' },
      { id: 'boss',    label: 'ボス',  icon: '🐉' },
      { id: 'equip',   label: '装備',  icon: '🎒' },
      { id: 'castle',  label: '城',    icon: '🏯' },
      { id: 'power',   label: '戦闘力', icon: '⚡' },
    ];

    const getProgress = (ach: typeof ACHIEVEMENTS[0]) => {
      const s = stats ?? {};
      if (ach.category === 'practice') return s.practiceTotal ?? 0;
      if (ach.id === 'boss1' || ach.id === 'boss5' || ach.id === 'boss10' || ach.id === 'boss20')
        return s.bossDefeated ?? 0;
      if (ach.id === 'equip1' || ach.id === 'equip5') return s.equipCount ?? 0;
      if (ach.id === 'equipSSR') return (s.hasSSR ? 1 : 0);
      if (ach.category === 'castle') return s.castleCount ?? 0;
      if (ach.category === 'power') return s.golfPower ?? 0;
      return 0;
    };

    const filtered = activeCategory === 'all'
      ? ACHIEVEMENTS
      : ACHIEVEMENTS.filter(a => a.category === activeCategory);
    const unlockedCount = (unlockedIds ?? []).length;

    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
        <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
          {/* ヘッダー */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8,
              borderRadius: 20, borderWidth: 1, borderColor: C.gold + '70', backgroundColor: C.gold + '18' }} onPress={onBack}>
              <Text style={{ fontSize: 13, color: C.goldLight, fontWeight: '800' }}>← 戻る</Text>
            </TouchableOpacity>
            <Text style={{ fontSize: 20, fontWeight: '900', color: C.cream }}>🏆 実績</Text>
            <View style={{ width: 60 }} />
          </View>

          {/* 進捗バナー */}
          <Animated.View style={{ opacity: fade, transform: [{ translateY: slide }], marginBottom: 16 }}>
            <View style={{ backgroundColor: C.card, borderRadius: 16, padding: 20,
              borderWidth: 1.5, borderColor: C.gold + '80' }}>
              <Text style={{ fontSize: 10, color: C.gold, fontWeight: '700', letterSpacing: 5, marginBottom: 10 }}>
                — ACHIEVEMENTS —
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6, marginBottom: 12 }}>
                <Text style={{ fontSize: 48, fontWeight: '900', color: C.gold }}>{unlockedCount}</Text>
                <Text style={{ fontSize: 18, color: C.gray1, marginBottom: 8 }}>/ {ACHIEVEMENTS.length}</Text>
              </View>
              <View style={{ height: 8, backgroundColor: C.gray2, borderRadius: 4, overflow: 'hidden' }}>
                <View style={{ height: '100%', borderRadius: 4, backgroundColor: C.gold,
                  width: `${(unlockedCount / ACHIEVEMENTS.length) * 100}%` as any,
                  shadowColor: C.gold, shadowOpacity: 0.6, shadowRadius: 4 }} />
              </View>
              <Text style={{ fontSize: 11, color: C.gray1, marginTop: 8 }}>
                {Math.round((unlockedCount / ACHIEVEMENTS.length) * 100)}% 解除済み
              </Text>
            </View>
          </Animated.View>

          {/* カテゴリタブ */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8, marginBottom: 16, paddingBottom: 2 }}>
            {categories.map(cat => {
              const isActive = activeCategory === cat.id;
              return (
                <TouchableOpacity key={cat.id}
                  style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5,
                    borderColor: isActive ? C.gold : C.gray2,
                    backgroundColor: isActive ? C.gold + '20' : C.card }}
                  onPress={() => setActiveCategory(cat.id)}>
                  <Text style={{ fontSize: 12, fontWeight: '900', color: isActive ? C.gold : C.gray1 }}>
                    {cat.icon} {cat.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* 実績リスト */}
          <Animated.View style={{ opacity: fade }}>
            {filtered.map(ach => {
              const unlocked = (unlockedIds ?? []).includes(ach.id);
              const progress = getProgress(ach);
              const pct = Math.min((progress / ach.goal) * 100, 100);
              return (
                <View key={ach.id} style={{ backgroundColor: unlocked ? ach.color + '12' : C.card,
                  borderRadius: 14, padding: 16, marginBottom: 10,
                  borderWidth: unlocked ? 1.5 : 1,
                  borderColor: unlocked ? ach.color + '80' : C.border,
                  opacity: unlocked ? 1 : 0.75 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    {/* アイコン */}
                    <View style={{ width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center',
                      backgroundColor: unlocked ? ach.color + '25' : C.card2,
                      borderWidth: 1.5, borderColor: unlocked ? ach.color : C.gray2 }}>
                      <Text style={{ fontSize: unlocked ? 24 : 20, opacity: unlocked ? 1 : 0.4 }}>
                        {unlocked ? ach.icon : '🔒'}
                      </Text>
                    </View>
                    {/* 情報 */}
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                        <Text style={{ fontSize: 14, fontWeight: '900',
                          color: unlocked ? ach.color : C.cream }}>
                          {ach.name}
                        </Text>
                        {unlocked && (
                          <View style={{ backgroundColor: ach.color + '30', borderRadius: 8,
                            paddingHorizontal: 7, paddingVertical: 2, borderWidth: 1, borderColor: ach.color + '60' }}>
                            <Text style={{ fontSize: 9, fontWeight: '900', color: ach.color }}>✓ 解除済み</Text>
                          </View>
                        )}
                      </View>
                      <Text style={{ fontSize: 11, color: C.gray1, marginBottom: unlocked ? 0 : 6 }}>
                        {ach.desc}
                      </Text>
                      {!unlocked && (
                        <>
                          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                            <Text style={{ fontSize: 10, color: C.gray1 }}>
                              {progress.toLocaleString()} / {ach.goal.toLocaleString()}
                            </Text>
                            <Text style={{ fontSize: 10, color: ach.color, fontWeight: '800' }}>
                              {Math.round(pct)}%
                            </Text>
                          </View>
                          <View style={{ height: 6, backgroundColor: C.gray2, borderRadius: 3, overflow: 'hidden' }}>
                            <View style={{ height: '100%', borderRadius: 3,
                              backgroundColor: ach.color, width: `${pct}%` as any }} />
                          </View>
                        </>
                      )}
                    </View>
                  </View>
                </View>
              );
            })}
          </Animated.View>
          <View style={{ height: 32 }} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ========== SHARE CARD (ViewShot でキャプチャされる静的ビュー) ==========
  function ShareCard({ golfPower, castleTitle, powerRankLabel, powerRankColor, bossDefeated, castleCount, achievementCount, courseCount }: any) {
    const accent = powerRankColor ?? '#D4A017';
    return (
      <View style={{ backgroundColor: '#0A0805', borderRadius: 20, padding: 26,
        borderWidth: 2, borderColor: '#D4A017', width: 340, alignSelf: 'center' }}>
        {/* ヘッダー */}
        <View style={{ alignItems: 'center', marginBottom: 14 }}>
          <Text style={{ fontSize: 11, color: '#D4A017', fontWeight: '900', letterSpacing: 5 }}>⛳ GOLF SHOGUN RPG ⛳</Text>
          <Text style={{ fontSize: 26, fontWeight: '900', color: '#E8D5B0', marginTop: 4, letterSpacing: 3 }}>ゴルフ将軍</Text>
          <Text style={{ fontSize: 13, color: '#D4A017', fontWeight: '800', letterSpacing: 1 }}>～100切りRPG～</Text>
        </View>
        <View style={{ height: 1, backgroundColor: '#D4A017', opacity: 0.4, marginBottom: 14 }} />
        {/* 戦闘力 */}
        <View style={{ alignItems: 'center', marginBottom: 16 }}>
          <Text style={{ fontSize: 10, color: '#8A7A6A', letterSpacing: 4, marginBottom: 4 }}>⚡ GOLF POWER</Text>
          <Text style={{ fontSize: 54, fontWeight: '900', color: accent, lineHeight: 60 }}>
            {(golfPower ?? 0).toLocaleString()}
          </Text>
          <View style={{ backgroundColor: accent + '25', borderRadius: 14, paddingHorizontal: 16,
            paddingVertical: 5, borderWidth: 1, borderColor: accent + '70', marginTop: 6 }}>
            <Text style={{ fontSize: 13, fontWeight: '900', color: accent }}>{powerRankLabel ?? '修行見習い'}</Text>
          </View>
        </View>
        {/* スタッツグリッド */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
          {[
            { icon: '👑', label: '称号',     val: castleTitle ?? '修行中' },
            { icon: '🗾', label: '出陣',     val: `${courseCount ?? 0}回` },
            { icon: '🐉', label: 'ボス討伐', val: `${bossDefeated ?? 0}/20` },
            { icon: '🏯', label: '城制覇',   val: `${castleCount ?? 0}/5城` },
            { icon: '🎖️', label: '実績',     val: `${achievementCount ?? 0}/17` },
          ].map((item, i) => (
            <View key={i} style={{ minWidth: '46%', flex: 1, backgroundColor: '#1A1410', borderRadius: 10,
              padding: 10, alignItems: 'center', borderWidth: 1, borderColor: '#2A2018' }}>
              <Text style={{ fontSize: 16, marginBottom: 3 }}>{item.icon}</Text>
              <Text style={{ fontSize: 9, color: '#8A7A6A', marginBottom: 2, letterSpacing: 1 }}>{item.label}</Text>
              <Text style={{ fontSize: 12, fontWeight: '900', color: '#E8D5B0' }}>{item.val}</Text>
            </View>
          ))}
        </View>
        <View style={{ height: 1, backgroundColor: '#D4A017', opacity: 0.3, marginBottom: 12 }} />
        <Text style={{ fontSize: 10, color: '#8A7A6A', textAlign: 'center', letterSpacing: 1 }}>
          #ゴルフ将軍　#100切り　#ゴルフ　#片手打ち
        </Text>
      </View>
    );
  }

  // ========== SHARE SCREEN ==========
  function ShareScreen({ golfPower, castleTitle, bossDefeated, castleCount, achievementCount, courseCount, onBack }: any) {
    const viewShotRef = useRef<any>(null);
    const [capturing, setCapturing] = useState(false);
    const fade = useRef(new Animated.Value(0)).current;
    const slide = useRef(new Animated.Value(40)).current;

    useEffect(() => {
      Animated.parallel([
        Animated.timing(fade, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(slide, { toValue: 0, tension: 50, friction: 10, useNativeDriver: true }),
      ]).start();
    }, []);

    const powerRank = getPowerRank(golfPower ?? 0);

    const shareText = [
      '⛳ ゴルフ将軍 ～100切りRPG～',
      '',
      `⚡ 戦闘力: ${(golfPower ?? 0).toLocaleString()}`,
      `👑 称号: ${castleTitle ?? '修行中'}`,
      `🐉 ボス討伐: ${bossDefeated ?? 0} / 20体`,
      `🏯 城制覇: ${castleCount ?? 0} / 5城`,
      `🎖️ 実績: ${achievementCount ?? 0} / 17個`,
      '',
      '#ゴルフ将軍 #100切り #ゴルフ #片手打ち',
    ].join('\n');

    const captureImage = async (): Promise<string | null> => {
      try {
        const uri = await viewShotRef.current?.capture();
        return uri ?? null;
      } catch {
        return null;
      }
    };

    // X (Twitter) — ブラウザでtweet intentを開く
    const shareToX = () => {
      const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;
      Linking.openURL(url).catch(() => Share.share({ message: shareText }));
    };

    // Instagram — 画像キャプチャ → ネイティブシェアシートで Instagram を選択
    const shareToInstagram = async () => {
      setCapturing(true);
      const uri = await captureImage();
      setCapturing(false);
      if (!uri) {
        // 画像キャプチャ失敗時 → Instagram アプリを開くだけ
        Linking.openURL('instagram://app').catch(() => Share.share({ message: shareText }));
        return;
      }
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Instagramでシェア' });
      } else {
        Share.share({ message: shareText });
      }
    };

    // その他 — 画像 + ネイティブシェアシート
    const shareOther = async () => {
      setCapturing(true);
      const uri = await captureImage();
      setCapturing(false);
      if (uri) {
        const canShare = await Sharing.isAvailableAsync();
        if (canShare) {
          await Sharing.shareAsync(uri, { mimeType: 'image/png' });
          return;
        }
      }
      Share.share({ message: shareText });
    };

    // 画像保存
    const saveImage = async () => {
      setCapturing(true);
      const uri = await captureImage();
      setCapturing(false);
      if (!uri) { Alert.alert('エラー', '画像の生成に失敗しました'); return; }
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: '画像を保存' });
      } else {
        Alert.alert('', '端末の保存機能はこのプラットフォームでは未対応です');
      }
    };

    const SNS_BUTTONS = [
      {
        label: '𝕏 でシェア',
        sub: 'X (Twitter) に投稿',
        icon: '𝕏',
        bg: '#000000',
        border: '#333333',
        textColor: '#FFFFFF',
        onPress: shareToX,
      },
      {
        label: 'Instagram',
        sub: 'ストーリーズ・フィードでシェア',
        icon: '📸',
        bg: '#1A0A1A',
        border: '#C13584',
        textColor: '#E1306C',
        onPress: shareToInstagram,
      },
      {
        label: 'その他でシェア',
        sub: 'LINE・メール・その他SNS',
        icon: '📤',
        bg: C.card,
        border: C.border,
        textColor: C.cream,
        onPress: shareOther,
      },
      {
        label: '画像を保存',
        sub: 'シェアカードを画像として保存',
        icon: '💾',
        bg: C.gold + '15',
        border: C.gold,
        textColor: C.gold,
        onPress: saveImage,
      },
    ];

    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
        <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
          {/* ヘッダー */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8,
              borderRadius: 20, borderWidth: 1, borderColor: C.gold + '70', backgroundColor: C.gold + '18' }} onPress={onBack}>
              <Text style={{ fontSize: 13, color: C.goldLight, fontWeight: '800' }}>← 戻る</Text>
            </TouchableOpacity>
            <Text style={{ fontSize: 20, fontWeight: '900', color: C.cream }}>📤 シェア</Text>
            <View style={{ width: 60 }} />
          </View>

          {/* カードプレビュー */}
          <Animated.View style={{ opacity: fade, transform: [{ translateY: slide }], marginBottom: 24, alignItems: 'center' }}>
            <Text style={{ fontSize: 10, color: C.gray1, letterSpacing: 3, marginBottom: 12 }}>— SHARE CARD PREVIEW —</Text>
            <ViewShot ref={viewShotRef} options={{ format: 'png', quality: 1.0 }}>
              <ShareCard
                golfPower={golfPower}
                castleTitle={castleTitle}
                powerRankLabel={powerRank.label}
                powerRankColor={powerRank.color}
                bossDefeated={bossDefeated}
                castleCount={castleCount}
                achievementCount={achievementCount}
                courseCount={courseCount}
              />
            </ViewShot>
            <Text style={{ fontSize: 10, color: C.gray1, marginTop: 10 }}>
              ※ 上記のカードが画像として生成されます
            </Text>
          </Animated.View>

          {/* シェアボタン */}
          <Animated.View style={{ opacity: fade, gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 }}>
              <View style={{ flex: 1, height: 1, backgroundColor: C.gold, opacity: 0.3 }} />
              <Text style={{ fontSize: 11, fontWeight: '900', color: C.gold, letterSpacing: 4 }}>シェア先を選択</Text>
              <View style={{ flex: 1, height: 1, backgroundColor: C.gold, opacity: 0.3 }} />
            </View>

            {SNS_BUTTONS.map((btn, i) => (
              <TouchableOpacity key={i}
                style={{ backgroundColor: btn.bg, borderRadius: 14, borderWidth: 1.5,
                  borderColor: btn.border, paddingHorizontal: 20, paddingVertical: 16,
                  flexDirection: 'row', alignItems: 'center', gap: 14,
                  opacity: capturing ? 0.5 : 1 }}
                onPress={btn.onPress}
                disabled={capturing}
                activeOpacity={0.75}>
                <View style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center',
                  backgroundColor: btn.border + '20', borderWidth: 1, borderColor: btn.border }}>
                  <Text style={{ fontSize: 20 }}>{btn.icon}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: '900', color: btn.textColor, marginBottom: 2 }}>
                    {btn.label}
                  </Text>
                  <Text style={{ fontSize: 11, color: C.gray1 }}>{btn.sub}</Text>
                </View>
                <Text style={{ fontSize: 16, color: btn.textColor, opacity: 0.7 }}>›</Text>
              </TouchableOpacity>
            ))}

            {capturing && (
              <View style={{ alignItems: 'center', paddingVertical: 8 }}>
                <Text style={{ fontSize: 12, color: C.gold }}>📸 画像を生成中...</Text>
              </View>
            )}

            {/* シェアテキストプレビュー */}
            <View style={{ backgroundColor: C.card2, borderRadius: 12, padding: 16, marginTop: 8,
              borderWidth: 1, borderColor: C.border }}>
              <Text style={{ fontSize: 11, fontWeight: '800', color: C.gold, marginBottom: 8, letterSpacing: 2 }}>
                📝 シェアテキスト
              </Text>
              <Text style={{ fontSize: 12, color: C.cream, lineHeight: 20 }}>{shareText}</Text>
            </View>
          </Animated.View>

          <View style={{ height: 32 }} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ========== RANKING DATA ==========
  // TODO: 将来Firebaseなどオンラインランキングに置き換え可能な構造
  const RANKING_DATA = [
    { rank: 1,  name: '将軍タカ',     power: 120000, title: 'ゴルフ将軍', icon: '⛳' },
    { rank: 2,  name: '侍ケン',       power: 110000, title: '大名',       icon: '👘' },
    { rank: 3,  name: '武将ヒロ',     power: 95000,  title: '武将',       icon: '🔥' },
    { rank: 4,  name: 'ゴルフ太郎',   power: 82000,  title: '侍',         icon: '🗡️' },
    { rank: 5,  name: '剣豪マサ',     power: 74000,  title: '剣豪',       icon: '⚡' },
    { rank: 6,  name: '足軽ユウ',     power: 61000,  title: '足軽',       icon: '⚔️' },
    { rank: 7,  name: '修行中サクラ', power: 48000,  title: '見習い',     icon: '🌱' },
    { rank: 8,  name: '一刀流コウ',   power: 35000,  title: '侍見習い',   icon: '🛡️' },
    { rank: 9,  name: '道場ナカ',     power: 22000,  title: '下級武士',   icon: '🌿' },
    { rank: 10, name: '初心ハル',     power: 11000,  title: '修行中',     icon: '🌾' },
  ];

  // ========== RANKING SCREEN ==========
  function RankingScreen({ playerPower, playerTitle, onBack }: any) {
    const fade = useRef(new Animated.Value(0)).current;
    const slide = useRef(new Animated.Value(40)).current;
    useEffect(() => {
      Animated.parallel([
        Animated.timing(fade, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(slide, { toValue: 0, tension: 50, friction: 10, useNativeDriver: true }),
      ]).start();
    }, []);

    // 自分の順位を計算（将来はサーバーから取得）
    const myPower = playerPower ?? 0;
    const myRank = RANKING_DATA.filter(r => r.power > myPower).length + 1;
    const myTitle = playerTitle ?? '修行中';

    const rankBadge = (rank: number) => {
      if (rank === 1) return { icon: '🥇', color: '#FFD700', bg: '#2A2000' };
      if (rank === 2) return { icon: '🥈', color: '#C0C0C0', bg: '#1A1A1A' };
      if (rank === 3) return { icon: '🥉', color: '#CD7F32', bg: '#1A1000' };
      return { icon: `${rank}`, color: C.gray1, bg: C.card };
    };

    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
        <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
          {/* ヘッダー */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8,
              borderRadius: 20, borderWidth: 1, borderColor: C.gold + '70', backgroundColor: C.gold + '18' }} onPress={onBack}>
              <Text style={{ fontSize: 13, color: C.goldLight, fontWeight: '800' }}>← 戻る</Text>
            </TouchableOpacity>
            <Text style={{ fontSize: 20, fontWeight: '900', color: C.cream }}>🏆 ランキング</Text>
            <View style={{ width: 60 }} />
          </View>

          {/* タイトルバナー */}
          <Animated.View style={{ opacity: fade, transform: [{ translateY: slide }], marginBottom: 16 }}>
            <View style={{ backgroundColor: C.card, borderRadius: 16, padding: 20, borderWidth: 1.5,
              borderColor: C.gold, alignItems: 'center' }}>
              <Text style={{ fontSize: 10, color: C.gold, fontWeight: '700', letterSpacing: 6, marginBottom: 8 }}>
                — RANKING —
              </Text>
              <Text style={{ fontSize: 28, fontWeight: '900', color: C.gold, letterSpacing: 4 }}>全国ランキング</Text>
              <Text style={{ fontSize: 11, color: C.gray1, marginTop: 6 }}>戦闘力で競え！天下一のゴルファーを目指せ</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12,
                backgroundColor: C.gray2, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 6 }}>
                <Text style={{ fontSize: 10, color: C.gray1 }}>👥 ※現在はサンプルデータで表示中</Text>
              </View>
            </View>
          </Animated.View>

          {/* ランキングリスト */}
          <Animated.View style={{ opacity: fade }}>
            {RANKING_DATA.map((entry, i) => {
              const badge = rankBadge(entry.rank);
              const isTop3 = entry.rank <= 3;
              return (
                <View key={entry.rank} style={{
                  backgroundColor: badge.bg, borderRadius: 14, padding: 16, marginBottom: 10,
                  borderWidth: isTop3 ? 2 : 1,
                  borderColor: isTop3 ? badge.color : C.border,
                  shadowColor: isTop3 ? badge.color : 'transparent',
                  shadowOpacity: isTop3 ? 0.3 : 0, shadowRadius: 8, elevation: isTop3 ? 4 : 0,
                }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                    {/* 順位バッジ */}
                    <View style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center',
                      backgroundColor: badge.color + '25', borderWidth: 1.5, borderColor: badge.color }}>
                      {isTop3 ? (
                        <Text style={{ fontSize: 22 }}>{badge.icon}</Text>
                      ) : (
                        <Text style={{ fontSize: 14, fontWeight: '900', color: badge.color }}>{badge.icon}</Text>
                      )}
                    </View>
                    {/* プレイヤー情報 */}
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                        <Text style={{ fontSize: 15, fontWeight: '900', color: isTop3 ? badge.color : C.cream }}>
                          {entry.name}
                        </Text>
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Text style={{ fontSize: 10 }}>{entry.icon}</Text>
                        <Text style={{ fontSize: 11, color: isTop3 ? badge.color + 'CC' : C.gray1, fontWeight: '700' }}>
                          {entry.title}
                        </Text>
                      </View>
                    </View>
                    {/* 戦闘力 */}
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={{ fontSize: 10, color: C.gray1, marginBottom: 2 }}>戦闘力</Text>
                      <Text style={{ fontSize: 18, fontWeight: '900', color: isTop3 ? badge.color : C.cream }}>
                        {entry.power.toLocaleString()}
                      </Text>
                    </View>
                  </View>
                  {/* 1位は特別バー */}
                  {entry.rank === 1 && (
                    <View style={{ marginTop: 10, height: 3, borderRadius: 2, backgroundColor: C.gold, opacity: 0.6 }} />
                  )}
                </View>
              );
            })}
          </Animated.View>

          {/* 区切り */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 16 }}>
            <View style={{ flex: 1, height: 1, backgroundColor: C.gold, opacity: 0.3 }} />
            <Text style={{ fontSize: 11, fontWeight: '900', color: C.gold, letterSpacing: 4 }}>あなた</Text>
            <View style={{ flex: 1, height: 1, backgroundColor: C.gold, opacity: 0.3 }} />
          </View>

          {/* 自分のカード */}
          <Animated.View style={{ opacity: fade, transform: [{ translateY: slide }] }}>
            {(() => {
              const myBadge = rankBadge(myRank);
              const isMyTop3 = myRank <= 3;
              return (
                <View style={{ backgroundColor: C.gold + '15', borderRadius: 16, padding: 18,
                  borderWidth: 2, borderColor: C.gold,
                  shadowColor: C.gold, shadowOpacity: 0.4, shadowRadius: 12, elevation: 6 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                    {/* 順位バッジ */}
                    <View style={{ width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center',
                      backgroundColor: isMyTop3 ? myBadge.color + '30' : C.gold + '25',
                      borderWidth: 2, borderColor: isMyTop3 ? myBadge.color : C.gold }}>
                      {isMyTop3 ? (
                        <Text style={{ fontSize: 26 }}>{myBadge.icon}</Text>
                      ) : (
                        <Text style={{ fontSize: 15, fontWeight: '900', color: C.gold }}>{myRank}</Text>
                      )}
                    </View>
                    {/* プレイヤー情報 */}
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                        <Text style={{ fontSize: 16, fontWeight: '900', color: C.gold }}>あなた</Text>
                        <View style={{ backgroundColor: C.gold + '30', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2,
                          borderWidth: 1, borderColor: C.gold }}>
                          <Text style={{ fontSize: 9, fontWeight: '900', color: C.gold }}>自分</Text>
                        </View>
                      </View>
                      <Text style={{ fontSize: 12, color: C.goldLight, fontWeight: '700' }}>{myTitle}</Text>
                    </View>
                    {/* 戦闘力 */}
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={{ fontSize: 10, color: C.gray1, marginBottom: 2 }}>戦闘力</Text>
                      <Text style={{ fontSize: 22, fontWeight: '900', color: C.gold }}>
                        {(myPower ?? 0).toLocaleString()}
                      </Text>
                    </View>
                  </View>
                  {/* 次の目標 */}
                  {myRank > 1 && (() => {
                    const above = RANKING_DATA.find(r => r.rank === myRank - 1) ??
                                  RANKING_DATA.filter(r => r.power > myPower).sort((a, b) => a.power - b.power)[0];
                    if (!above) return null;
                    const diff = above.power - myPower;
                    return (
                      <View style={{ marginTop: 12, backgroundColor: C.card2, borderRadius: 10,
                        paddingHorizontal: 14, paddingVertical: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Text style={{ fontSize: 11, color: C.gray1 }}>
                          {above.name} を抜くまで
                        </Text>
                        <Text style={{ fontSize: 13, fontWeight: '900', color: C.goldLight }}>
                          ⚡ あと {diff.toLocaleString()}
                        </Text>
                      </View>
                    );
                  })()}
                  {myRank === 1 && (
                    <View style={{ marginTop: 12, backgroundColor: C.gold + '20', borderRadius: 10,
                      paddingHorizontal: 14, paddingVertical: 8, alignItems: 'center' }}>
                      <Text style={{ fontSize: 13, fontWeight: '900', color: C.gold }}>👑 あなたが天下一！</Text>
                    </View>
                  )}
                </View>
              );
            })()}
          </Animated.View>
          <View style={{ height: 32 }} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ========== EQUIPMENT SCREEN ==========
  function EquipmentScreen({ inventory, equipped, onEquip, onBack }: any) {
    const fade = useRef(new Animated.Value(0)).current;
    const slide = useRef(new Animated.Value(40)).current;
    useEffect(() => {
      Animated.parallel([
        Animated.timing(fade, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(slide, { toValue: 0, tension: 50, friction: 10, useNativeDriver: true }),
      ]).start();
    }, []);

    const equippedItem = equipped ? EQUIPMENTS.find(e => e.id === equipped) ?? null : null;

    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
        <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
          {/* ヘッダー */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8,
              borderRadius: 20, borderWidth: 1, borderColor: C.gold + '70', backgroundColor: C.gold + '18' }} onPress={onBack}>
              <Text style={{ fontSize: 13, color: C.goldLight, fontWeight: '800' }}>← 戻る</Text>
            </TouchableOpacity>
            <Text style={{ fontSize: 20, fontWeight: '900', color: C.cream }}>🎒 装備</Text>
            <View style={{ width: 60 }} />
          </View>

          {/* 現在の装備 */}
          <Animated.View style={{ opacity: fade, transform: [{ translateY: slide }], marginBottom: 16 }}>
            <View style={{ backgroundColor: equippedItem ? RARITY[equippedItem.rarity].bg : C.card,
              borderRadius: 16, padding: 20, borderWidth: 1.5,
              borderColor: equippedItem ? RARITY[equippedItem.rarity].color : C.border }}>
              <Text style={{ fontSize: 11, fontWeight: '700', letterSpacing: 5, marginBottom: 12,
                color: equippedItem ? RARITY[equippedItem.rarity].color : C.gray1 }}>
                — 装備中 —
              </Text>
              {equippedItem ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <Text style={{ fontSize: 44 }}>{equippedItem.icon}</Text>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <View style={{ backgroundColor: RARITY[equippedItem.rarity].color + '30', borderRadius: 6,
                        paddingHorizontal: 8, paddingVertical: 2, borderWidth: 1, borderColor: RARITY[equippedItem.rarity].color }}>
                        <Text style={{ fontSize: 10, fontWeight: '900', color: RARITY[equippedItem.rarity].color }}>
                          {RARITY[equippedItem.rarity].label}
                        </Text>
                      </View>
                      <Text style={{ fontSize: 16, fontWeight: '900', color: RARITY[equippedItem.rarity].color }}>
                        {equippedItem.name}
                      </Text>
                    </View>
                    <Text style={{ fontSize: 11, color: C.gray1, marginBottom: 4 }}>{equippedItem.desc}</Text>
                    <Text style={{ fontSize: 20, fontWeight: '900', color: RARITY[equippedItem.rarity].color }}>
                      ⚡ +{equippedItem.power.toLocaleString()}
                    </Text>
                  </View>
                </View>
              ) : (
                <View style={{ alignItems: 'center', paddingVertical: 16 }}>
                  <Text style={{ fontSize: 32 }}>🔒</Text>
                  <Text style={{ fontSize: 13, color: C.gray1, marginTop: 8 }}>ボス討伐で装備をドロップ！</Text>
                </View>
              )}
            </View>
          </Animated.View>

          {/* 所持装備一覧 */}
          <Animated.View style={{ opacity: fade }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <View style={{ flex: 1, height: 1, backgroundColor: C.gold, opacity: 0.3 }} />
              <Text style={{ fontSize: 11, fontWeight: '900', color: C.gold, letterSpacing: 4 }}>所持装備</Text>
              <View style={{ flex: 1, height: 1, backgroundColor: C.gold, opacity: 0.3 }} />
            </View>

            {(!inventory || inventory.length === 0) ? (
              <View style={{ backgroundColor: C.card, borderRadius: 14, padding: 24, alignItems: 'center',
                borderWidth: 1, borderColor: C.border }}>
                <Text style={{ fontSize: 28 }}>📭</Text>
                <Text style={{ fontSize: 13, color: C.gray1, marginTop: 10, textAlign: 'center' }}>
                  まだ装備がありません。{'\n'}ボスを討伐して装備をゲット！
                </Text>
              </View>
            ) : (
              inventory.map((itemId: string, idx: number) => {
                const item = EQUIPMENTS.find(e => e.id === itemId);
                if (!item) return null;
                const rar = RARITY[item.rarity];
                const isEquipped = equipped === item.id;
                return (
                  <View key={`${itemId}_${idx}`} style={{ backgroundColor: isEquipped ? rar.bg : C.card,
                    borderRadius: 14, padding: 16, marginBottom: 10,
                    borderWidth: isEquipped ? 2 : 1, borderColor: isEquipped ? rar.color : C.border }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                      <Text style={{ fontSize: 32 }}>{item.icon}</Text>
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                          <View style={{ backgroundColor: rar.color + '30', borderRadius: 6,
                            paddingHorizontal: 7, paddingVertical: 2, borderWidth: 1, borderColor: rar.color }}>
                            <Text style={{ fontSize: 9, fontWeight: '900', color: rar.color }}>{rar.label}</Text>
                          </View>
                          <Text style={{ fontSize: 14, fontWeight: '900', color: isEquipped ? rar.color : C.cream }}>
                            {item.name}
                          </Text>
                          {isEquipped && (
                            <View style={{ backgroundColor: rar.color + '20', borderRadius: 8,
                              paddingHorizontal: 8, paddingVertical: 2, borderWidth: 1, borderColor: rar.color }}>
                              <Text style={{ fontSize: 9, fontWeight: '900', color: rar.color }}>装備中</Text>
                            </View>
                          )}
                        </View>
                        <Text style={{ fontSize: 10, color: C.gray1 }}>{item.desc}</Text>
                      </View>
                      <View style={{ alignItems: 'flex-end', gap: 8 }}>
                        <Text style={{ fontSize: 14, fontWeight: '900', color: rar.color }}>+{item.power.toLocaleString()}</Text>
                        <TouchableOpacity
                          style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8,
                            backgroundColor: isEquipped ? C.gray2 : rar.color,
                            opacity: isEquipped ? 0.5 : 1 }}
                          onPress={() => !isEquipped && onEquip(item.id)}
                          disabled={isEquipped}>
                          <Text style={{ fontSize: 11, fontWeight: '900', color: isEquipped ? C.gray1 : C.bg }}>
                            {isEquipped ? '装備中' : '装備する'}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                );
              })
            )}

            {/* レアリティ説明 */}
            <View style={{ backgroundColor: C.card2, borderRadius: 12, padding: 16, marginTop: 8,
              borderWidth: 1, borderColor: C.border }}>
              <Text style={{ fontSize: 12, fontWeight: '800', color: C.gold, marginBottom: 10, letterSpacing: 2 }}>
                🎲 ドロップ確率
              </Text>
              {([
                { key: 'SSR' as RarityKey, pct: '5%' },
                { key: 'SR'  as RarityKey, pct: '10%' },
                { key: 'R'   as RarityKey, pct: '25%' },
                { key: 'N'   as RarityKey, pct: '60%' },
              ]).map(row => (
                <View key={row.key} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                  <View style={{ backgroundColor: RARITY[row.key].color + '25', borderRadius: 6,
                    paddingHorizontal: 8, paddingVertical: 2, borderWidth: 1, borderColor: RARITY[row.key].color, marginRight: 10 }}>
                    <Text style={{ fontSize: 10, fontWeight: '900', color: RARITY[row.key].color }}>{row.key}</Text>
                  </View>
                  <Text style={{ fontSize: 12, color: C.cream, flex: 1 }}>
                    {row.key === 'SSR' ? '将軍の名刀' : row.key === 'SR' ? '龍の牙 / 雷神の剛鉄' :
                     row.key === 'R'   ? '鉄の刃 / 銀の太刀' : '竹の打棒'}
                  </Text>
                  <Text style={{ fontSize: 12, fontWeight: '900', color: RARITY[row.key].color }}>{row.pct}</Text>
                </View>
              ))}
            </View>
          </Animated.View>
          <View style={{ height: 32 }} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ========== GUIDE SCREEN ==========
  function GuideScreen({ onBack }: any) {
    const SECTIONS = [
      {
        icon: '🤚',
        title: 'スイングの本質を感じる',
        body: 'ゴルフスイングは本来とてもシンプルな動きです。しかし両手でクラブを握ると、多くのゴルファーは力みや余計な動きをしてしまいます。\n\n片手でクラブを振ることで、体の回転やクラブの重さを自然に感じることができ、スイングの本質を理解しやすくなります。',
      },
      {
        icon: '🎯',
        title: 'ミート率を高める',
        body: '片手打ちは、ミート率を高めるための練習としても非常に効果的です。クラブフェースを正しくボールに当てないとボールが飛ばないため、インパクトの感覚が自然と磨かれていきます。',
      },
      {
        icon: '🔄',
        title: '手打ちを防ぐ',
        body: '片手打ちは手打ちを防ぐ練習にもなります。体の回転を使わなければボールを打つことが難しいため、体主導のスイングを身につけることができます。',
      },
      {
        icon: '📈',
        title: 'この練習を続けることで',
        body: '・ミート率の向上\n・スイングの安定\n・再現性の高いスイング\n\nが身についていきます。',
      },
    ];

    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
        <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
          <View style={gd.header}>
            <TouchableOpacity style={gd.backBtn} onPress={onBack}><Text style={gd.back}>← 戻る</Text></TouchableOpacity>
            <Text style={gd.title}>📖 学ぶ</Text>
            <View style={{ width: 50 }} />
          </View>

          {/* タイトルカード */}
          <View style={gd.heroCard}>
            <Text style={gd.heroLabel}>— PHILOSOPHY —</Text>
            <Text style={gd.heroTitle}>なぜ片手打ちが{'\n'}大切なのか？</Text>
            <View style={gd.heroDivider} />
            <Text style={gd.heroSub}>3000球の修行に込められた意味</Text>
          </View>

          {/* イントロ */}
          <View style={gd.introCard}>
            <Text style={gd.introText}>
              そこで大切になるのが「片手打ち」です。
            </Text>
          </View>

          {/* セクション */}
          {SECTIONS.map((s, i) => (
            <View key={i} style={gd.section}>
              <View style={gd.sectionHeader}>
                <Text style={gd.sectionIcon}>{s.icon}</Text>
                <Text style={gd.sectionTitle}>{s.title}</Text>
              </View>
              <Text style={gd.sectionBody}>{s.body}</Text>
            </View>
          ))}

          {/* 締めの言葉 */}
          <View style={gd.closingCard}>
            <Text style={gd.closingText}>
              最初は難しく感じるかもしれません。{'\n'}
              しかし1球1球積み重ねることで、{'\n'}
              確実にスイングは変わっていきます。
            </Text>
            <View style={gd.closingDivider} />
            <Text style={gd.closingQuote}>
              このアプリでは「3000球の片手打ち修行」を通して、{'\n'}
              あなたのスイング作りをサポートします。
            </Text>
            <Text style={gd.closingFinal}>焦らず、1球ずつ。{'\n'}ゴルフ将軍を目指して修行を続けていきましょう。</Text>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  const gd = StyleSheet.create({
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    backBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: C.gold + '70', backgroundColor: C.gold + '18' },
    back: { fontSize: 13, color: C.goldLight, fontWeight: '800' },
    title: { fontSize: 20, fontWeight: '900', color: C.cream },
    heroCard: { backgroundColor: C.card, borderRadius: 16, padding: 28, marginBottom: 14,
      borderWidth: 1, borderColor: '#FF8C42' + '50', alignItems: 'center' },
    heroLabel: { fontSize: 10, color: '#FF8C42', fontWeight: '700', letterSpacing: 6, marginBottom: 14 },
    heroTitle: { fontSize: 26, fontWeight: '900', color: C.cream, textAlign: 'center', lineHeight: 38, letterSpacing: 2 },
    heroDivider: { width: 40, height: 2, backgroundColor: '#FF8C42', opacity: 0.6, marginVertical: 16, borderRadius: 2 },
    heroSub: { fontSize: 12, color: C.gray1, letterSpacing: 1 },
    introCard: { backgroundColor: C.card2, borderRadius: 12, padding: 18, marginBottom: 14,
      borderLeftWidth: 3, borderLeftColor: '#FF8C42', borderWidth: 1, borderColor: C.border },
    introText: { fontSize: 15, color: C.cream, lineHeight: 26, fontWeight: '700' },
    section: { backgroundColor: C.card, borderRadius: 14, padding: 18, marginBottom: 12,
      borderWidth: 1, borderColor: C.border },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
    sectionIcon: { fontSize: 22 },
    sectionTitle: { fontSize: 15, fontWeight: '900', color: C.goldLight, flex: 1 },
    sectionBody: { fontSize: 14, color: C.cream, lineHeight: 24 },
    closingCard: { backgroundColor: C.card, borderRadius: 16, padding: 24, marginBottom: 14,
      borderWidth: 1, borderColor: C.gold + '40', alignItems: 'center' },
    closingText: { fontSize: 14, color: C.cream, lineHeight: 26, textAlign: 'center' },
    closingDivider: { width: 60, height: 1, backgroundColor: C.gold, opacity: 0.4, marginVertical: 18 },
    closingQuote: { fontSize: 13, color: C.gray1, lineHeight: 24, textAlign: 'center', marginBottom: 16 },
    closingFinal: { fontSize: 16, fontWeight: '900', color: C.gold, textAlign: 'center', lineHeight: 28, letterSpacing: 1 },
  });

  // ========== GUIDE SCREEN 2 ==========
  function GuideScreen2({ onBack }: any) {
    const SECTIONS = [
      {
        icon: '🔍',
        title: 'スイングをゆっくり確認できる',
        body: 'ハーフショットはスイングが小さいため、体の動きやクラブの動きを感じやすくなります。フルスイングでは速すぎて分かりにくい動きも、ハーフショットならゆっくり確認することができます。',
      },
      {
        icon: '🎯',
        title: 'ミート率を上げる',
        body: 'ハーフショットはミート率を上げる練習としてもとても効果的です。力ではなく正しいインパクトでボールを打つ感覚が身についていきます。',
      },
      {
        icon: '📏',
        title: '距離感と方向性を安定させる',
        body: 'ゴルフは遠くに飛ばすだけではなく距離をコントロールするスポーツです。ハーフショットの練習をすることで距離感や方向性が安定していきます。',
      },
      {
        icon: '🏆',
        title: 'プロも大切にする基本',
        body: '多くのプロゴルファーも練習の最初はハーフショットから始めます。それだけ基本として大切な練習です。',
      },
    ];

    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
        <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
          <View style={gd2.header}>
            <TouchableOpacity style={gd2.backBtn} onPress={onBack}><Text style={gd2.back}>← 戻る</Text></TouchableOpacity>
            <Text style={gd2.title}>📗 学ぶ②</Text>
            <View style={{ width: 60 }} />
          </View>

          {/* タイトルカード */}
          <View style={gd2.heroCard}>
            <Text style={gd2.heroLabel}>— HALF SHOT —</Text>
            <Text style={gd2.heroTitle}>なぜハーフショットが{'\n'}大切なのか？</Text>
            <View style={gd2.heroDivider} />
            <Text style={gd2.heroSub}>うまい人ほど小さなスイングを大切にする</Text>
          </View>

          {/* イントロ */}
          <View style={gd2.introCard}>
            <Text style={gd2.introText}>
              ゴルフがうまい人ほど、いきなりフルスイングの練習はしません。{'\n'}まず大切にしているのがハーフショットです。
            </Text>
          </View>

          {/* セクション */}
          {SECTIONS.map((s, i) => (
            <View key={i} style={gd2.section}>
              <View style={gd2.sectionHeader}>
                <Text style={gd2.sectionIcon}>{s.icon}</Text>
                <Text style={gd2.sectionTitle}>{s.title}</Text>
              </View>
              <Text style={gd2.sectionBody}>{s.body}</Text>
            </View>
          ))}

          {/* 修行の順番 */}
          <View style={gd2.orderCard}>
            <Text style={gd2.orderLabel}>— 修行の順番 —</Text>
            <View style={gd2.orderRow}>
              <View style={gd2.orderStep}><Text style={gd2.orderIcon}>🤚</Text><Text style={gd2.orderName}>片手打ち</Text></View>
              <Text style={gd2.orderArrow}>→</Text>
              <View style={[gd2.orderStep, gd2.orderStepActive]}><Text style={gd2.orderIcon}>⛳</Text><Text style={[gd2.orderName, { color: C.blue }]}>ハーフ</Text></View>
              <Text style={gd2.orderArrow}>→</Text>
              <View style={gd2.orderStep}><Text style={gd2.orderIcon}>🏌️</Text><Text style={gd2.orderName}>フル</Text></View>
            </View>
          </View>

          {/* 締めの言葉 */}
          <View style={gd2.closingCard}>
            <Text style={gd2.closingText}>
              最初は小さなスイングでも大丈夫です。{'\n'}
              1球ずつ丁寧に打つことで、{'\n'}
              スイングの安定とミート率が向上していきます。
            </Text>
            <View style={gd2.closingDivider} />
            <Text style={gd2.closingFinal}>焦らず、1球ずつ練習を続けていきましょう。</Text>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  const gd2 = StyleSheet.create({
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    backBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: C.gold + '70', backgroundColor: C.gold + '18' },
    back: { fontSize: 13, color: C.goldLight, fontWeight: '800' },
    title: { fontSize: 20, fontWeight: '900', color: C.cream },
    heroCard: { backgroundColor: C.card, borderRadius: 16, padding: 28, marginBottom: 14,
      borderWidth: 1, borderColor: C.blue + '60', alignItems: 'center' },
    heroLabel: { fontSize: 10, color: C.blue, fontWeight: '700', letterSpacing: 6, marginBottom: 14 },
    heroTitle: { fontSize: 26, fontWeight: '900', color: C.cream, textAlign: 'center', lineHeight: 38, letterSpacing: 2 },
    heroDivider: { width: 40, height: 2, backgroundColor: C.blue, opacity: 0.7, marginVertical: 16, borderRadius: 2 },
    heroSub: { fontSize: 12, color: C.gray1, letterSpacing: 1 },
    introCard: { backgroundColor: C.card2, borderRadius: 12, padding: 18, marginBottom: 14,
      borderLeftWidth: 3, borderLeftColor: C.blue, borderWidth: 1, borderColor: C.border },
    introText: { fontSize: 15, color: C.cream, lineHeight: 26, fontWeight: '700' },
    section: { backgroundColor: C.card, borderRadius: 14, padding: 18, marginBottom: 12, borderWidth: 1, borderColor: C.border },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
    sectionIcon: { fontSize: 22 },
    sectionTitle: { fontSize: 15, fontWeight: '900', color: C.blue, flex: 1 },
    sectionBody: { fontSize: 14, color: C.cream, lineHeight: 24 },
    orderCard: { backgroundColor: C.card, borderRadius: 14, padding: 20, marginBottom: 12, borderWidth: 1, borderColor: C.blue + '40', alignItems: 'center' },
    orderLabel: { fontSize: 10, color: C.blue, fontWeight: '700', letterSpacing: 4, marginBottom: 16 },
    orderRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    orderStep: { alignItems: 'center', padding: 10, borderRadius: 10, borderWidth: 1, borderColor: C.gray2, backgroundColor: C.card2, minWidth: 64 },
    orderStepActive: { borderColor: C.blue, backgroundColor: C.blue + '20' },
    orderIcon: { fontSize: 22, marginBottom: 4 },
    orderName: { fontSize: 11, fontWeight: '800', color: C.gray1 },
    orderArrow: { fontSize: 18, color: C.gold, fontWeight: '900' },
    closingCard: { backgroundColor: C.card, borderRadius: 16, padding: 24, marginBottom: 14, borderWidth: 1, borderColor: C.blue + '40', alignItems: 'center' },
    closingText: { fontSize: 14, color: C.cream, lineHeight: 26, textAlign: 'center' },
    closingDivider: { width: 60, height: 1, backgroundColor: C.blue, opacity: 0.5, marginVertical: 18 },
    closingFinal: { fontSize: 16, fontWeight: '900', color: C.blue, textAlign: 'center', lineHeight: 28, letterSpacing: 1 },
  });

  // ========== PRACTICE SCREEN ==========
  function PracticeScreen({ counts, clubCounts, scales, onTap, onTap10, onSubCat, onAddClub, onSubClub, onBack, totalFullShots, totalHalfShots, ohRank }: any) {
    const [selectedClub, setSelectedClub] = useState('driver');
    const [shotType, setShotType] = useState<'full' | 'half'>('full');
    const club = CLUBS.find(c => c.id === selectedClub)!;
    const clubKey = `${selectedClub}_${shotType}`;
    const clubCount = clubCounts[clubKey] ?? 0;
    const clubPct = Math.min((clubCount / 1500) * 100, 100);
    const barAnim = useRef(new Animated.Value(0)).current;
    const s1 = useRef(new Animated.Value(1)).current;
    const s10 = useRef(new Animated.Value(1)).current;
    const s50 = useRef(new Animated.Value(1)).current;

    useEffect(() => {
      Animated.timing(barAnim, { toValue: clubPct, duration: 600, useNativeDriver: false }).start();
    }, [clubPct]);

    const tapClubBtn = (anim: Animated.Value, n: number) => {
      Animated.sequence([
        Animated.timing(anim, { toValue: 0.92, duration: 60, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 1, duration: 80, useNativeDriver: true }),
      ]).start();
      onAddClub(clubKey, n);
    };

    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
        <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
          <View style={pr.header}>
            <TouchableOpacity style={pr.backBtn} onPress={onBack}><Text style={pr.back}>← 戻る</Text></TouchableOpacity>
            <Text style={pr.title}>⚔️ 修行</Text>
            <View style={{ width: 50 }} />
          </View>
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: 14 }}>
            <View style={{ flex: 1, backgroundColor: C.card, borderRadius: 10, padding: 10, borderWidth: 1, borderColor: C.goldLight + '40', alignItems: 'center' }}>
              <Text style={{ fontSize: 10, color: C.gray1, letterSpacing: 1 }}>フル合計</Text>
              <Text style={{ fontSize: 20, fontWeight: '900', color: C.goldLight }}>{(totalFullShots ?? 0).toLocaleString()}<Text style={{ fontSize: 11, color: C.gray1 }}>球</Text></Text>
            </View>
            <View style={{ flex: 1, backgroundColor: C.card, borderRadius: 10, padding: 10, borderWidth: 1, borderColor: C.blue + '40', alignItems: 'center' }}>
              <Text style={{ fontSize: 10, color: C.gray1, letterSpacing: 1 }}>ハーフ合計</Text>
              <Text style={{ fontSize: 20, fontWeight: '900', color: C.blue }}>{(totalHalfShots ?? 0).toLocaleString()}<Text style={{ fontSize: 11, color: C.gray1 }}>球</Text></Text>
            </View>
          </View>

          {/* 片手打ち修行 */}
          <View style={pr.section}>
            <View style={pr.sectionTitle}><View style={pr.sLine} /><Text style={pr.sText}>片手打ち修行</Text><View style={pr.sLine} /></View>
          </View>
          {(() => {
            const ohCount = counts.onehanded;
            const ohPct = Math.min((ohCount / 5000) * 100, 100);
            const currentRank = ohRank;
            const nextRank = OH_RANKS.find(r => ohCount < r.threshold);
            const rankColor = currentRank?.color ?? C.green;
            return (
              <View style={[pr.card, { borderColor: rankColor + '70', borderWidth: 1.5 }]}>
                <View style={pr.cardHeader}>
                  <View style={[pr.iconBox, { backgroundColor: rankColor + '20' }]}><Text style={{ fontSize: 20 }}>🤚</Text></View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={pr.catName}>片手打ち</Text>
                    <Text style={pr.catSub}>ONE HAND · 目標 5,000球</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={[pr.catCount, { color: rankColor }]}>{ohCount.toLocaleString()}</Text>
                    <Text style={pr.catGoal}>/ 5,000</Text>
                  </View>
                </View>
                {currentRank && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10, paddingHorizontal: 4 }}>
                    <View style={{ paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, borderWidth: 1, borderColor: rankColor, backgroundColor: rankColor + '20' }}>
                      <Text style={{ fontSize: 13, fontWeight: '900', color: rankColor }}>{currentRank.icon} {currentRank.title}</Text>
                    </View>
                    <Text style={{ fontSize: 10, color: C.gray1, letterSpacing: 1 }}>{currentRank.en}</Text>
                  </View>
                )}
                {nextRank && (
                  <Text style={{ fontSize: 11, color: C.gray1, marginBottom: 8, paddingHorizontal: 4 }}>
                    次の称号「{nextRank.title}」まで あと {(nextRank.threshold - ohCount).toLocaleString()}球
                  </Text>
                )}
                {!nextRank && <Text style={{ fontSize: 11, color: C.gold, marginBottom: 8, paddingHorizontal: 4, fontWeight: '800' }}>⛳ 最高位「ゴルフ将軍」に到達！</Text>}
                <View style={pr.barTrack}><View style={[pr.barFill, { backgroundColor: rankColor, width: `${ohPct}%` as any }]} /></View>
                <View style={pr.barMeta}>
                  <Text style={[pr.pct, { color: rankColor }]}>{Math.round(ohPct)}%</Text>
                  <Text style={pr.remain}>残り {Math.max(0, 5000 - ohCount).toLocaleString()}球</Text>
                </View>
                <View style={pr.btnRow}>
                  <TouchableOpacity style={pr.sm} onPress={() => onSubCat('onehanded')}><Text style={pr.smText}>−1</Text></TouchableOpacity>
                  <Animated.View style={[pr.main, { backgroundColor: rankColor, transform: [{ scale: scales['onehanded'] }], shadowColor: rankColor }]}>
                    <TouchableOpacity style={pr.mainInner} onPress={() => onTap('onehanded', 1)}><Text style={pr.mainText}>＋ 1球</Text></TouchableOpacity>
                  </Animated.View>
                  <TouchableOpacity style={[pr.sm, { backgroundColor: rankColor + '25' }]} onPress={() => onTap('onehanded', 10)}>
                    <Text style={[pr.smText, { color: rankColor }]}>＋10</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })()}

          {/* フル/ハーフ修行 */}
          <View style={pr.section}>
            <View style={pr.sectionTitle}><View style={pr.sLine} /><Text style={pr.sText}>基本修行</Text><View style={pr.sLine} /></View>
          </View>
          {CATS.filter(cat => cat.id !== 'onehanded').map(cat => {
            const pct = Math.min((counts[cat.id] / cat.goal) * 100, 100);
            return (
              <View key={cat.id} style={[pr.card, { borderColor: C.border }]}>
                <View style={pr.cardHeader}>
                  <View style={[pr.iconBox, { backgroundColor: cat.color + '18' }]}><Text style={{ fontSize: 20 }}>{cat.icon}</Text></View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={pr.catName}>{cat.name}</Text>
                    <Text style={pr.catSub}>{cat.sub}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={[pr.catCount, { color: cat.color }]}>{counts[cat.id].toLocaleString()}</Text>
                    <Text style={pr.catGoal}>/ {cat.goal.toLocaleString()}</Text>
                  </View>
                </View>
                <View style={pr.barTrack}><View style={[pr.barFill, { backgroundColor: cat.color, width: `${pct}%` as any }]} /></View>
                <View style={pr.barMeta}>
                  <Text style={[pr.pct, { color: cat.color }]}>{Math.round(pct)}%</Text>
                  <Text style={pr.remain}>残り {Math.max(0, cat.goal - counts[cat.id]).toLocaleString()}球</Text>
                </View>
                <View style={pr.btnRow}>
                  <TouchableOpacity style={pr.sm} onPress={() => onSubCat(cat.id)}><Text style={pr.smText}>−1</Text></TouchableOpacity>
                  <Animated.View style={[pr.main, { backgroundColor: cat.color, transform: [{ scale: scales[cat.id] }], shadowColor: cat.color }]}>
                    <TouchableOpacity style={pr.mainInner} onPress={() => onTap(cat.id, 1)}><Text style={pr.mainText}>＋ 1球</Text></TouchableOpacity>
                  </Animated.View>
                  <TouchableOpacity style={[pr.sm, { backgroundColor: cat.color + '20' }]} onPress={() => onTap10(cat.id)}>
                    <Text style={[pr.smText, { color: cat.color }]}>＋10</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}

          {/* クラブ別修行 */}
          <View style={pr.section}>
            <View style={pr.sectionTitle}><View style={pr.sLine} /><Text style={pr.sText}>武器選択</Text><View style={pr.sLine} /></View>
          </View>
          <View style={pr.clubGrid}>
            {CLUBS.map(c => {
              const isSelected = selectedClub === c.id;
              const cnt = (clubCounts[`${c.id}_full`] ?? 0) + (clubCounts[`${c.id}_half`] ?? 0);
              return (
                <TouchableOpacity key={c.id}
                  style={[pr.clubBtn, isSelected && { borderColor: c.color, backgroundColor: c.color + '20' }]}
                  onPress={() => setSelectedClub(c.id)}>
                  <Text style={[{ fontSize: 13 }, !isSelected && { opacity: 0.4 }]}>{c.icon}</Text>
                  <Text style={[pr.clubName, { color: isSelected ? c.color : C.gray1 }]}>{c.name}</Text>
                  {cnt > 0 && <Text style={[pr.clubCnt, { color: isSelected ? c.color : C.gray1 }]}>{cnt}</Text>}
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={[pr.card, { borderColor: club.color + '60' }]}>
            <View style={pr.cardHeader}>
              <Text style={{ fontSize: 28 }}>{club.icon}</Text>
              <View style={{ marginLeft: 12 }}>
                <Text style={pr.catSub}>選択中の武器</Text>
                <Text style={[pr.catName, { color: club.color }]}>{club.name}</Text>
              </View>
              <View style={{ flex: 1 }} />
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={pr.catSub}>{shotType === 'full' ? 'フルショット' : 'ハーフショット'}</Text>
                <Text style={[pr.catCount, { color: club.color }]}>{clubCount.toLocaleString()}<Text style={pr.catGoal}>球</Text></Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
              <TouchableOpacity
                style={{ flex: 1, paddingVertical: 8, borderRadius: 8, borderWidth: 1,
                  borderColor: shotType === 'full' ? C.goldLight : C.gray2,
                  backgroundColor: shotType === 'full' ? C.goldLight + '20' : 'transparent',
                  alignItems: 'center' }}
                onPress={() => setShotType('full')}>
                <Text style={{ fontSize: 13, fontWeight: '800', color: shotType === 'full' ? C.goldLight : C.gray1 }}>フル</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{ flex: 1, paddingVertical: 8, borderRadius: 8, borderWidth: 1,
                  borderColor: shotType === 'half' ? C.blue : C.gray2,
                  backgroundColor: shotType === 'half' ? C.blue + '20' : 'transparent',
                  alignItems: 'center' }}
                onPress={() => setShotType('half')}>
                <Text style={{ fontSize: 13, fontWeight: '800', color: shotType === 'half' ? C.blue : C.gray1 }}>ハーフ</Text>
              </TouchableOpacity>
            </View>
            <View style={pr.barRow2}>
              <Text style={pr.remain}>目標 1,500球</Text>
              <Text style={[pr.pct, { color: club.color }]}>{Math.round(clubPct)}%</Text>
            </View>
            <View style={pr.barTrack}>
              <Animated.View style={[pr.barFill, {
                backgroundColor: club.color,
                width: barAnim.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }),
              }]} />
            </View>
            <Text style={[pr.remain, { textAlign: 'right', marginBottom: 16 }]}>残り {Math.max(0, 1500 - clubCount).toLocaleString()}球</Text>
            <View style={pr.btnRow}>
              <Animated.View style={[pr.clubBigBtn, { borderColor: club.color, transform: [{ scale: s1 }] }]}>
                <TouchableOpacity style={pr.mainInner} onPress={() => tapClubBtn(s1, 1)}><Text style={[pr.mainText, { color: club.color }]}>＋1球</Text></TouchableOpacity>
              </Animated.View>
              <Animated.View style={[pr.main, { backgroundColor: club.color + 'CC', transform: [{ scale: s10 }], shadowColor: club.color }]}>
                <TouchableOpacity style={pr.mainInner} onPress={() => tapClubBtn(s10, 10)}><Text style={[pr.mainText, { color: C.bg }]}>＋10球</Text></TouchableOpacity>
              </Animated.View>
              <Animated.View style={[pr.main, { backgroundColor: club.color, transform: [{ scale: s50 }], shadowColor: club.color }]}>
                <TouchableOpacity style={pr.mainInner} onPress={() => tapClubBtn(s50, 50)}><Text style={[pr.mainText, { color: C.bg }]}>＋50球</Text></TouchableOpacity>
              </Animated.View>
            </View>
            <TouchableOpacity style={{ alignItems: 'center', paddingTop: 10 }} onPress={() => onSubClub(clubKey)}>
              <Text style={{ fontSize: 12, color: C.gray1 }}>− 1球 取り消し</Text>
            </TouchableOpacity>
          </View>

          {/* 戦績 */}
          {Object.values(clubCounts).some(v => v > 0) && (
            <View style={[pr.card, { borderColor: C.border }]}>
              <View style={pr.sectionTitle}><View style={pr.sLine} /><Text style={pr.sText}>武器別戦績</Text><View style={pr.sLine} /></View>
              {CLUBS.filter(c => ((clubCounts[`${c.id}_full`] ?? 0) + (clubCounts[`${c.id}_half`] ?? 0)) > 0).map(c => {
                const fullCnt = clubCounts[`${c.id}_full`] ?? 0;
                const halfCnt = clubCounts[`${c.id}_half`] ?? 0;
                const total = fullCnt + halfCnt;
                return (
                <View key={c.id} style={pr.statRow}>
                  <Text style={{ fontSize: 16, width: 24 }}>{c.icon}</Text>
                  <Text style={[pr.statName, { color: c.color }]}>{c.name}</Text>
                  <View style={pr.statBarTrack}>
                    <View style={[pr.statBarFill, { backgroundColor: c.color, width: `${Math.min((total / 1500) * 100, 100)}%` as any }]} />
                  </View>
                  <Text style={[pr.statCount, { color: c.color }]}>{total.toLocaleString()}</Text>
                </View>
                );
              })}
            </View>
          )}
          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  const pr = StyleSheet.create({
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    backBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: C.gold + '70', backgroundColor: C.gold + '18' },
    back: { fontSize: 13, color: C.goldLight, fontWeight: '800' },
    title: { fontSize: 20, fontWeight: '900', color: C.cream },
    section: { marginBottom: 12 },
    sectionTitle: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    sLine: { flex: 1, height: 1, backgroundColor: C.gold, opacity: 0.3 },
    sText: { fontSize: 11, fontWeight: '900', color: C.gold, letterSpacing: 4 },
    card: { backgroundColor: C.card, borderRadius: 14, padding: 18, marginBottom: 12, borderWidth: 1 },
    cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    iconBox: { width: 42, height: 42, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    catName: { fontSize: 15, fontWeight: '800', color: C.cream },
    catSub: { fontSize: 10, color: C.gray1, marginTop: 2, letterSpacing: 1 },
    catCount: { fontSize: 22, fontWeight: '900' },
    catGoal: { fontSize: 11, color: C.gray1 },
    barTrack: { height: 8, backgroundColor: C.gray2, borderRadius: 5, overflow: 'hidden', marginBottom: 6 },
    barFill: { height: '100%', borderRadius: 5 },
    barMeta: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
    barRow2: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
    pct: { fontSize: 12, fontWeight: '800' },
    remain: { fontSize: 12, color: C.gray1 },
    btnRow: { flexDirection: 'row', gap: 10 },
    sm: { width: 52, height: 48, borderRadius: 8, backgroundColor: C.gray2, alignItems: 'center', justifyContent: 'center' },
    smText: { fontSize: 13, fontWeight: '700', color: C.gray1 },
    main: { flex: 1, height: 50, borderRadius: 10, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 10, elevation: 6 },
    mainInner: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    mainText: { fontSize: 15, fontWeight: '900', color: C.bg },
    clubGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
    clubBtn: { width: (width - 56) / 6, aspectRatio: 1, borderRadius: 8, borderWidth: 1,
      borderColor: C.gray2, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center', padding: 4 },
    clubName: { fontSize: 9, fontWeight: '800', marginTop: 2 },
    clubCnt: { fontSize: 8, fontWeight: '700', marginTop: 1 },
    clubBigBtn: { flex: 1, height: 50, borderRadius: 10, borderWidth: 1, backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
    statRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 },
    statName: { fontSize: 12, fontWeight: '800', width: 44 },
    statBarTrack: { flex: 1, height: 8, backgroundColor: C.gray2, borderRadius: 5, overflow: 'hidden' },
    statBarFill: { height: '100%', borderRadius: 5 },
    statCount: { fontSize: 12, fontWeight: '800', width: 50, textAlign: 'right' },
  });

  // ========== STATUS SCREEN ==========
  function StatusScreen({ exp, counts, onBack }: any) {
    const lv = getLv(exp);
    const nextLv = LEVEL_DATA.find(l => l.lv === lv.lv + 1);
    const pct = lv.lv === 6 ? 100 : ((exp - lv.min) / (lv.max - lv.min)) * 100;
    const barAnim = useRef(new Animated.Value(0)).current;
    const glowAnim = useRef(new Animated.Value(0.5)).current;

    useEffect(() => {
      Animated.timing(barAnim, { toValue: pct, duration: 900, useNativeDriver: false }).start();
      Animated.loop(Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0.4, duration: 2000, useNativeDriver: true }),
      ])).start();
    }, [pct]);

    const stats = [
      { label: 'STR', val: Math.min(Math.round((counts.onehanded / 3000) * 100), 100), color: C.green },
      { label: 'POW', val: Math.min(Math.round((counts.full / 1500) * 100), 100), color: C.goldLight },
      { label: 'DEX', val: Math.min(Math.round((counts.half / 1500) * 100), 100), color: C.blue },
    ];

    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
        <ScrollView contentContainerStyle={{ padding: 20 }}>
          <View style={pr.header}>
            <TouchableOpacity style={pr.backBtn} onPress={onBack}><Text style={pr.back}>← 戻る</Text></TouchableOpacity>
            <Text style={pr.title}>📊 ステータス</Text>
            <View style={{ width: 50 }} />
          </View>

          <View style={[st2.card, { borderColor: lv.color + '50' }]}>
            <View style={st2.top}>
              <Animated.View style={[st2.avatarWrap, { opacity: glowAnim, shadowColor: lv.color }]}>
                <View style={[st2.avatar, { borderColor: lv.color }]}><Text style={{ fontSize: 46 }}>{lv.icon}</Text></View>
              </Animated.View>
              <View style={{ flex: 1 }}>
                <Text style={st2.lvSmall}>LEVEL</Text>
                <Text style={[st2.lvBig, { color: lv.color }]}>{lv.lv === 6 ? 'MAX' : lv.lv}</Text>
                <View style={[st2.titleBox, { borderColor: lv.color + '80' }]}>
                  <Text style={[st2.titleText, { color: lv.color }]}>「{lv.title}」</Text>
                </View>
              </View>
            </View>
            <View style={{ gap: 8 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={st2.expLabel}>修行経験値 EXP</Text>
                <Text style={st2.expVal}>{exp.toLocaleString()} / 3,000</Text>
              </View>
              <View style={st2.expTrack}>
                <Animated.View style={[st2.expFill, {
                  backgroundColor: lv.color,
                  width: barAnim.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }),
                }]} />
              </View>
              {lv.lv < 6
                ? <Text style={st2.next}>次の称号「<Text style={{ color: lv.color }}>{nextLv?.title}</Text>」まで {(lv.max - exp).toLocaleString()}球</Text>
                : <Text style={[st2.next, { color: C.redLight }]}>🏯 将軍 ─ 修行は完成された</Text>
              }
            </View>
          </View>

          <View style={st2.statCard}>
            <View style={pr.sectionTitle}><View style={pr.sLine} /><Text style={pr.sText}>ステータス</Text><View style={pr.sLine} /></View>
            {stats.map(s => (
              <View key={s.label} style={st2.statRow}>
                <Text style={st2.statLabel}>{s.label}</Text>
                <View style={st2.statTrack}><View style={[st2.statFill, { backgroundColor: s.color, width: `${s.val}%` as any }]} /></View>
                <Text style={[st2.statVal, { color: s.color }]}>{s.val}</Text>
              </View>
            ))}
          </View>
          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  const st2 = StyleSheet.create({
    card: { backgroundColor: C.card, borderRadius: 18, padding: 20, marginBottom: 16, borderWidth: 1 },
    top: { flexDirection: 'row', alignItems: 'center', gap: 20, marginBottom: 18 },
    avatarWrap: { shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 16, elevation: 8 },
    avatar: { width: 88, height: 88, borderRadius: 8, borderWidth: 2, backgroundColor: C.card2, alignItems: 'center', justifyContent: 'center' },
    lvSmall: { fontSize: 10, color: C.gray1, fontWeight: '700', letterSpacing: 3 },
    lvBig: { fontSize: 48, fontWeight: '900', lineHeight: 54 },
    titleBox: { borderWidth: 1, borderRadius: 3, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start', marginTop: 2 },
    titleText: { fontSize: 16, fontWeight: '900', letterSpacing: 2 },
    expLabel: { fontSize: 11, color: C.gray1, fontWeight: '700' },
    expVal: { fontSize: 11, color: C.cream, fontWeight: '700' },
    expTrack: { height: 8, backgroundColor: C.gray2, borderRadius: 4, overflow: 'hidden' },
    expFill: { height: '100%', borderRadius: 4 },
    next: { fontSize: 12, color: C.gray1, textAlign: 'right' },
    statCard: { backgroundColor: C.card, borderRadius: 18, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: C.border, gap: 12 },
    statRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 },
    statLabel: { fontSize: 12, fontWeight: '900', color: C.gray1, width: 36, letterSpacing: 1 },
    statTrack: { flex: 1, height: 8, backgroundColor: C.gray2, borderRadius: 8, overflow: 'hidden' },
    statFill: { height: '100%', borderRadius: 8 },
    statVal: { fontSize: 14, fontWeight: '900', width: 32, textAlign: 'right' },
  });

  // ========== TITLES SCREEN ==========
  function TitlesScreen({ exp, ohCount, onBack }: any) {
    const lv = getLv(exp);
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
        <ScrollView contentContainerStyle={{ padding: 20 }}>
          <View style={pr.header}>
            <TouchableOpacity style={pr.backBtn} onPress={onBack}><Text style={pr.back}>← 戻る</Text></TouchableOpacity>
            <Text style={pr.title}>👑 称号</Text>
            <View style={{ width: 50 }} />
          </View>
          {LEVEL_DATA.map((lvData, i) => {
            const reached = exp >= lvData.min;
            return (
              <View key={lvData.lv} style={[tl.card, { borderColor: reached ? lvData.color + '60' : C.gray2, opacity: reached ? 1 : 0.5 }]}>
                <Text style={tl.icon}>{reached ? lvData.icon : '🔒'}</Text>
                <View style={{ flex: 1, marginLeft: 14 }}>
                  <Text style={[tl.title, { color: reached ? lvData.color : C.gray1 }]}>「{lvData.title}」</Text>
                  <Text style={tl.en}>{lvData.en}</Text>
                  <Text style={[tl.exp, { color: reached ? C.gray1 : '#2A2018' }]}>{lvData.min.toLocaleString()} EXP</Text>
                </View>
                {reached && <View style={[tl.badge, { backgroundColor: lvData.color + '25', borderColor: lvData.color }]}>
                  <Text style={[tl.badgeText, { color: lvData.color }]}>取得済み</Text>
                </View>}
              </View>
            );
          })}

          {/* 片手打ち称号 */}
          <View style={{ marginVertical: 14 }}>
            <View style={pr.sectionTitle}><View style={pr.sLine} /><Text style={pr.sText}>片手打ち称号</Text><View style={pr.sLine} /></View>
          </View>
          {OH_RANKS.map((r) => {
            const reached = (ohCount ?? 0) >= r.threshold;
            return (
              <View key={r.threshold} style={[tl.card, { borderColor: reached ? r.color + '60' : C.gray2, opacity: reached ? 1 : 0.4 }]}>
                <Text style={tl.icon}>{reached ? r.icon : '🔒'}</Text>
                <View style={{ flex: 1, marginLeft: 14 }}>
                  <Text style={[tl.title, { color: reached ? r.color : C.gray1 }]}>「{r.title}」</Text>
                  <Text style={tl.en}>{r.en}</Text>
                  <Text style={[tl.exp, { color: reached ? C.gray1 : '#2A2018' }]}>🤚 {r.threshold.toLocaleString()}球</Text>
                </View>
                {reached && <View style={[tl.badge, { backgroundColor: r.color + '25', borderColor: r.color }]}>
                  <Text style={[tl.badgeText, { color: r.color }]}>取得済み</Text>
                </View>}
              </View>
            );
          })}

          <View style={[tl.skillCard]}>
            <View style={pr.sectionTitle}><View style={pr.sLine} /><Text style={pr.sText}>習得スキル</Text><View style={pr.sLine} /></View>
            <View style={tl.skillGrid}>
              {SKILLS.map(s => {
                const ok = lv.lv >= s.lv;
                return (
                  <View key={s.lv} style={[tl.skillItem, ok ? tl.skillOn : tl.skillOff]}>
                    <Text style={[{ fontSize: 22, marginBottom: 4 }, !ok && { opacity: 0.2 }]}>{ok ? s.icon : '🔒'}</Text>
                    <Text style={[tl.skillName, { color: ok ? C.cream : C.gray1 }]}>{s.name}</Text>
                    <Text style={[tl.skillDesc, { color: ok ? C.gray1 : '#2A2018' }]}>{ok ? s.desc : `LV${s.lv}で解放`}</Text>
                  </View>
                );
              })}
            </View>
          </View>
          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  const tl = StyleSheet.create({
    card: { backgroundColor: C.card, borderRadius: 14, padding: 18, marginBottom: 12, borderWidth: 1, flexDirection: 'row', alignItems: 'center' },
    icon: { fontSize: 36 },
    title: { fontSize: 20, fontWeight: '900', letterSpacing: 2 },
    en: { fontSize: 10, color: C.gray1, fontWeight: '700', letterSpacing: 2, marginTop: 2 },
    exp: { fontSize: 11, marginTop: 4 },
    badge: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
    badgeText: { fontSize: 11, fontWeight: '800' },
    skillCard: { backgroundColor: C.card, borderRadius: 14, padding: 20, marginTop: 4, borderWidth: 1, borderColor: C.border },
    skillGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 16 },
    skillItem: { width: (width - 82) / 2, borderRadius: 8, padding: 14 },
    skillOn: { backgroundColor: C.card2, borderWidth: 1, borderColor: 'rgba(212,160,23,0.2)' },
    skillOff: { backgroundColor: '#070503', borderWidth: 1, borderColor: '#1A1410' },
    skillName: { fontSize: 12, fontWeight: '800', marginBottom: 4 },
    skillDesc: { fontSize: 11, lineHeight: 15 },
  });

  // ========== RECORDS SCREEN ==========
  function RecordsScreen({ counts, clubCounts, onBack }: any) {
    const totalBalls = Object.values(counts).reduce((a: number, b: number) => a + b, 0) +
      Object.values(clubCounts).reduce((a: number, b: number) => a + b, 0);
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
        <ScrollView contentContainerStyle={{ padding: 20 }}>
          <View style={pr.header}>
            <TouchableOpacity style={pr.backBtn} onPress={onBack}><Text style={pr.back}>← 戻る</Text></TouchableOpacity>
            <Text style={pr.title}>📜 記録</Text>
            <View style={{ width: 50 }} />
          </View>
          <View style={[rc.totalCard]}>
            <Text style={rc.totalLabel}>本日の総修行数</Text>
            <Text style={rc.totalNum}>{totalBalls.toLocaleString()}<Text style={rc.totalUnit}> 球</Text></Text>
          </View>
          {CATS.map(cat => (
            <View key={cat.id} style={[rc.row, { borderColor: cat.color + '40' }]}>
              <Text style={{ fontSize: 22 }}>{cat.icon}</Text>
              <Text style={[rc.rowName, { color: cat.color }]}>{cat.name}</Text>
              <View style={rc.rowBarTrack}>
                <View style={[rc.rowBarFill, { backgroundColor: cat.color, width: `${Math.min((counts[cat.id] / cat.goal) * 100, 100)}%` as any }]} />
              </View>
              <Text style={[rc.rowCount, { color: cat.color }]}>{counts[cat.id].toLocaleString()}</Text>
            </View>
          ))}
          {CLUBS.filter(c => ((clubCounts[`${c.id}_full`] ?? 0) + (clubCounts[`${c.id}_half`] ?? 0)) > 0).map(c => {
            const fullCnt = clubCounts[`${c.id}_full`] ?? 0;
            const halfCnt = clubCounts[`${c.id}_half`] ?? 0;
            const total = fullCnt + halfCnt;
            return (
            <View key={c.id} style={[rc.row, { borderColor: c.color + '40' }]}>
              <Text style={{ fontSize: 22 }}>{c.icon}</Text>
              <Text style={[rc.rowName, { color: c.color }]}>{c.name}</Text>
              <View style={rc.rowBarTrack}>
                <View style={[rc.rowBarFill, { backgroundColor: c.color, width: `${Math.min((total / 1500) * 100, 100)}%` as any }]} />
              </View>
              <Text style={[rc.rowCount, { color: c.color }]}>{total.toLocaleString()}</Text>
            </View>
            );
          })}
          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  const rc = StyleSheet.create({
    totalCard: { backgroundColor: C.card, borderRadius: 18, padding: 24, marginBottom: 16, borderWidth: 1, borderColor: C.border, alignItems: 'center' },
    totalLabel: { fontSize: 12, color: C.gold, fontWeight: '700', letterSpacing: 2, marginBottom: 8 },
    totalNum: { fontSize: 52, fontWeight: '900', color: C.cream },
    totalUnit: { fontSize: 20, color: C.gray1 },
    row: { backgroundColor: C.card, borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
    rowName: { fontSize: 13, fontWeight: '800', width: 60 },
    rowBarTrack: { flex: 1, height: 8, backgroundColor: C.gray2, borderRadius: 5, overflow: 'hidden' },
    rowBarFill: { height: '100%', borderRadius: 5 },
    rowCount: { fontSize: 13, fontWeight: '900', width: 50, textAlign: 'right' },
  });

  // ========== MAIN ==========
  export default function App() {
    const [screen, setScreen] = useState<Screen>('title');
    const [counts, setCounts] = useState<Record<string, number>>({ onehanded: 0, full: 0, half: 0 });
    const [clubCounts, setClubCounts] = useState<Record<string, number>>({});
    const [lvUpData, setLvUpData] = useState<typeof LEVEL_DATA[0] | null>(null);
    const [showLvUp, setShowLvUp] = useState(false);
    const [ohRankData, setOHRankData] = useState<typeof OH_RANKS[0] | null>(null);
    const [showOHRank, setShowOHRank] = useState(false);
    const ohRankQueue = useRef<typeof OH_RANKS[0][]>([]);
    const [latestScore, setLatestScore] = useState<number | null>(null);
    const [courseCount, setCourseCount] = useState(0);
    const [currentScoreTitle, setCurrentScoreTitle] = useState<typeof SCORE_TITLES[0] | null>(null);
    const [showScoreTitleModal, setShowScoreTitleModal] = useState(false);
    const [scoreTitleModalData, setScoreTitleModalData] = useState<typeof SCORE_TITLES[0] | null>(null);
    const [showScoreInput, setShowScoreInput] = useState(false);
    const [conquestData, setConquestData] = useState<typeof REGIONS[0] | null>(null);
    const [showConquest, setShowConquest] = useState(false);
    const [showUnification, setShowUnification] = useState(false);
    const conquestQueue = useRef<typeof REGIONS[0][]>([]);
    const [dailyDate, setDailyDate] = useState(getTodayStr());
    const [dailyProgress, setDailyProgress] = useState<Record<string, number>>({ onehanded: 0, half: 0, full: 0 });
    const [dailyCompleted, setDailyCompleted] = useState(false);
    const [dailyBonusExp, setDailyBonusExp] = useState(0);
    const [showDailyComplete, setShowDailyComplete] = useState(false);
    const [castleConquestData, setCastleConquestData] = useState<typeof CASTLES[0] | null>(null);
    const [showCastleConquest, setShowCastleConquest] = useState(false);
    const castleConquestQueue = useRef<typeof CASTLES[0][]>([]);
    const [bossProgress, setBossProgress] = useState<{ defeatedIds: string[]; currentDmg: number }>({ defeatedIds: [], currentDmg: 0 });
    const [showBossDefeat, setShowBossDefeat] = useState(false);
    const [bossDefeatData, setBossDefeatData] = useState<typeof BOSSES[0] | null>(null);
    const [showGrandFinale, setShowGrandFinale] = useState(false);
    const [grandFinaleType, setGrandFinaleType] = useState<'castle' | 'boss' | null>(null);
    const grandFinaleShown = useRef({ castle: false, boss: false });
    const [inventory, setInventory] = useState<string[]>([]);
    const [equipped, setEquipped] = useState<string | null>(null);
    const [droppedEquipment, setDroppedEquipment] = useState<typeof EQUIPMENTS[0] | null>(null);
    const [achievements, setAchievements] = useState<string[]>([]);
    const [showAchievementUnlock, setShowAchievementUnlock] = useState(false);
    const [achievementUnlockData, setAchievementUnlockData] = useState<typeof ACHIEVEMENTS[0] | null>(null);
    const achievementQueue = useRef<typeof ACHIEVEMENTS[0][]>([]);
    const achievementMounted = useRef(false);

    const titleScale = useRef(new Animated.Value(1)).current;
    const titleOpacity = useRef(new Animated.Value(1)).current;

    const scales = useRef<Record<string, Animated.Value>>({
      onehanded: new Animated.Value(1), full: new Animated.Value(1), half: new Animated.Value(1),
    }).current;

    // ========== AsyncStorage LOAD ==========
    useEffect(() => {
      AsyncStorage.getItem('golfShogunData').then(raw => {
        if (!raw) return;
        try {
          const d = JSON.parse(raw);
          if (d.counts)        setCounts(d.counts);
          if (d.clubCounts)    setClubCounts(d.clubCounts);
          if (d.latestScore !== undefined) setLatestScore(d.latestScore);
          if (d.courseCount)   setCourseCount(d.courseCount);
          if (d.currentScoreTitle) setCurrentScoreTitle(d.currentScoreTitle);
          if (d.dailyDate)     setDailyDate(d.dailyDate);
          if (d.dailyProgress) setDailyProgress(d.dailyProgress);
          if (d.dailyCompleted) setDailyCompleted(d.dailyCompleted);
          if (d.dailyBonusExp)  setDailyBonusExp(d.dailyBonusExp);
          if (d.bossProgress)   setBossProgress(d.bossProgress);
          if (d.inventory)      setInventory(d.inventory);
          if (d.equipped !== undefined) setEquipped(d.equipped);
          if (d.achievements)   setAchievements(d.achievements);
        } catch {}
      });
    }, []);

    // ========== AsyncStorage SAVE ==========
    useEffect(() => {
      AsyncStorage.setItem('golfShogunData', JSON.stringify({
        counts, clubCounts, latestScore, courseCount, currentScoreTitle,
        dailyDate, dailyProgress, dailyCompleted, dailyBonusExp, bossProgress,
        inventory, equipped, achievements,
      })).catch(() => {});
    }, [counts, clubCounts, latestScore, courseCount, dailyDate, dailyProgress, dailyCompleted, dailyBonusExp, bossProgress, inventory, equipped, achievements]);

    // ========== Daily reset check (dailyDate変化時に0時リセット判定) ==========
    useEffect(() => {
      const today = getTodayStr();
      if (dailyDate !== today) {
        setDailyDate(today);
        setDailyProgress({ onehanded: 0, half: 0, full: 0 });
        setDailyCompleted(false);
        setDailyBonusExp(0);
      }
    }, [dailyDate]);

    const baseExp = Object.values(counts).reduce((a, b) => a + b, 0);
    const clubExp = Object.values(clubCounts).reduce((a, b) => a + b, 0);
    const courseBonus = courseCount * 200;
    const scoreBonus = latestScore ? Math.max(0, (130 - latestScore) * 20) : 0;
    const totalExp = baseExp + clubExp + courseBonus + scoreBonus + dailyBonusExp;

    const totalFullShots = Object.entries(clubCounts).filter(([k]) => k.endsWith('_full')).reduce((a, [, v]) => a + v, 0);
    const totalHalfShots = Object.entries(clubCounts).filter(([k]) => k.endsWith('_half')).reduce((a, [, v]) => a + v, 0);
    const castlePracticeTotal = baseExp + clubExp;
    const conqueredCastlesNum = getConqueredCastleCount(castlePracticeTotal);
    const totalBossReward = BOSSES.filter(b => bossProgress.defeatedIds.includes(b.id)).reduce((s, b) => s + b.reward, 0);
    const equippedItem = equipped ? EQUIPMENTS.find(e => e.id === equipped) ?? null : null;
    const equipmentPower = equippedItem?.power ?? 0;
    const golfPower = calcGolfPower({
      counts,
      totalHalf: (counts.half ?? 0) + totalHalfShots,
      totalFull: (counts.full ?? 0) + totalFullShots,
      courseCount,
      conqueredCastleCount: conqueredCastlesNum,
      bossReward: totalBossReward,
      equipmentPower,
    });

    // ========== ACHIEVEMENT CHECK ==========
    const checkAchievements = (stats: {
      practiceTotal: number; bossDefeated: number;
      equipCount: number; hasSSR: boolean;
      castleCount: number; golfPower: number;
    }) => {
      setAchievements(prev => {
        const newUnlocks: typeof ACHIEVEMENTS[0][] = [];
        for (const ach of ACHIEVEMENTS) {
          if (prev.includes(ach.id)) continue;
          let val = 0;
          if (ach.category === 'practice')                                val = stats.practiceTotal;
          else if (ach.id === 'boss1' || ach.id === 'boss5' ||
                   ach.id === 'boss10' || ach.id === 'boss20')            val = stats.bossDefeated;
          else if (ach.id === 'equip1' || ach.id === 'equip5')            val = stats.equipCount;
          else if (ach.id === 'equipSSR')                                 val = stats.hasSSR ? 1 : 0;
          else if (ach.category === 'castle')                             val = stats.castleCount;
          else if (ach.category === 'power')                              val = stats.golfPower;
          if (val >= ach.goal) newUnlocks.push(ach);
        }
        if (newUnlocks.length > 0) {
          achievementQueue.current = [...achievementQueue.current, ...newUnlocks];
          setTimeout(() => {
            if (achievementQueue.current.length > 0) {
              setAchievementUnlockData(achievementQueue.current.shift()!);
              setShowAchievementUnlock(true);
            }
          }, 400);
          return [...prev, ...newUnlocks.map(a => a.id)];
        }
        return prev;
      });
    };

    // 実績チェック — 関連stateが変化するたびに自動実行
    useEffect(() => {
      if (!achievementMounted.current) {
        achievementMounted.current = true;
        return; // 初回（ロード直後）はスキップ
      }
      const practiceTotal = (counts.onehanded ?? 0) + (counts.half ?? 0) + (counts.full ?? 0)
        + Object.values(clubCounts).reduce((a: number, b: number) => a + b, 0);
      checkAchievements({
        practiceTotal,
        bossDefeated: bossProgress.defeatedIds.length,
        equipCount: inventory.length,
        hasSSR: inventory.some(id => EQUIPMENTS.find(e => e.id === id)?.rarity === 'SSR'),
        castleCount: conqueredCastlesNum,
        golfPower,
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [counts.onehanded, counts.half, counts.full, bossProgress.defeatedIds.length,
        inventory.length, conqueredCastlesNum, golfPower]);

    const checkLevelUp = (prev: number, next: number) => {
      if (getLv(next).lv > getLv(prev).lv) { setLvUpData(getLv(next)); setShowLvUp(true); }
    };

    const checkOHRank = (prevOH: number, nextOH: number) => {
      const newRanks = OH_RANKS.filter(r => prevOH < r.threshold && nextOH >= r.threshold);
      if (newRanks.length > 0) {
        ohRankQueue.current = [...ohRankQueue.current, ...newRanks];
        if (!showOHRank) {
          setOHRankData(ohRankQueue.current.shift()!);
          setShowOHRank(true);
        }
      }
    };

    const checkConquest = (prevExp: number, nextExp: number) => {
      const newlyConquered = REGIONS.filter(r => prevExp < r.threshold && nextExp >= r.threshold);
      if (newlyConquered.length > 0) {
        conquestQueue.current = [...conquestQueue.current, ...newlyConquered];
        if (!showConquest && !showUnification) {
          const next = conquestQueue.current.shift()!;
          setConquestData(next);
          if (getConqueredCount(nextExp) >= 8) {
            setShowUnification(true);
          } else {
            setShowConquest(true);
          }
        }
      }
    };

    const checkCastleConquest = (prevPT: number, nextPT: number) => {
      const newlyCaptured = CASTLES.filter(c => prevPT < c.threshold && nextPT >= c.threshold);
      if (newlyCaptured.length > 0) {
        const prevCastleCount = getConqueredCastleCount(prevPT);
        const newCastleCount = getConqueredCastleCount(nextPT);
        const prevTitle = getCastleTitle(prevCastleCount);
        const newTitle = getCastleTitle(newCastleCount);
        const isAll = newCastleCount >= CASTLES.length;
        const enriched = newlyCaptured.map((c, i) => ({
          ...c,
          powerBonus: i === 0 ? newlyCaptured.length * 100 : 0,
          prevTitle,
          newTitle,
          titleChanged: prevTitle.title !== newTitle.title,
          isAll,
        }));
        castleConquestQueue.current = [...castleConquestQueue.current, ...enriched];
        if (!showCastleConquest) {
          setCastleConquestData(castleConquestQueue.current.shift()!);
          setShowCastleConquest(true);
        }
      }
    };

    const handleOHRankClose = () => {
      if (ohRankQueue.current.length > 0) {
        setOHRankData(ohRankQueue.current.shift()!);
      } else {
        setShowOHRank(false);
        setOHRankData(null);
      }
    };

    const handleScoreEntry = (score: number) => {
      setShowScoreInput(false);
      const newTitle = getScoreTitle(score);
      setLatestScore(score);
      setCourseCount(prev => prev + 1);
      setCurrentScoreTitle(newTitle);
      setScoreTitleModalData(newTitle);
      setShowScoreTitleModal(true);
      damageBoss(BOSS_DMG.course);
    };

    const goToMenu = () => {
      Animated.parallel([
        Animated.timing(titleScale, { toValue: 1.06, duration: 280, useNativeDriver: true }),
        Animated.timing(titleOpacity, { toValue: 0, duration: 280, useNativeDriver: true }),
      ]).start(() => {
        setScreen('menu');
        titleScale.setValue(1);
        titleOpacity.setValue(1);
      });
    };

    const dropEquipment = (): typeof EQUIPMENTS[0] => {
      const roll = Math.random() * 100;
      let rarityKey: RarityKey;
      if (roll < 5)        rarityKey = 'SSR';
      else if (roll < 15)  rarityKey = 'SR';
      else if (roll < 40)  rarityKey = 'R';
      else                 rarityKey = 'N';
      const pool = EQUIPMENTS.filter(e => e.rarity === rarityKey);
      return pool[Math.floor(Math.random() * pool.length)];
    };

    const damageBoss = (dmg: number) => {
      setBossProgress(prev => {
        const activeBoss = BOSSES.find(b => !prev.defeatedIds.includes(b.id));
        if (!activeBoss) return prev;
        const newDmg = prev.currentDmg + dmg;
        if (newDmg >= activeBoss.hp) {
          const newDefeated = [...prev.defeatedIds, activeBoss.id];
          const dropped = dropEquipment();
          setInventory(inv => [...inv, dropped.id]);
          setTimeout(() => {
            setBossDefeatData(activeBoss);
            setDroppedEquipment(dropped);
            setShowBossDefeat(true);
          }, 100);
          return { defeatedIds: newDefeated, currentDmg: 0 };
        }
        return { ...prev, currentDmg: newDmg };
      });
    };

    const tap = (id: string, n: number) => {
      Animated.sequence([
        Animated.timing(scales[id], { toValue: 0.92, duration: 60, useNativeDriver: true }),
        Animated.timing(scales[id], { toValue: 1, duration: 80, useNativeDriver: true }),
      ]).start();
      setCounts(prev => {
        const next = { ...prev, [id]: prev[id] + n };
        const prevTotal = Object.values(prev).reduce((a, b) => a + b, 0) + clubExp + courseBonus + scoreBonus + dailyBonusExp;
        const nextTotal = Object.values(next).reduce((a, b) => a + b, 0) + clubExp + courseBonus + scoreBonus + dailyBonusExp;
        checkLevelUp(prevTotal, nextTotal);
        checkConquest(prevTotal, nextTotal);
        if (id === 'onehanded') checkOHRank(prev[id], next[id]);
        const prevPT = Object.values(prev).reduce((a, b) => a + b, 0) + clubExp;
        const nextPT = Object.values(next).reduce((a, b) => a + b, 0) + clubExp;
        checkCastleConquest(prevPT, nextPT);
        return next;
      });
      damageBoss((BOSS_DMG[id] ?? 1) * n);
      const quest = DAILY_QUESTS.find(q => q.id === id);
      if (quest && !dailyCompleted) {
        setDailyProgress(prev => {
          const newVal = Math.min((prev[id] ?? 0) + n, quest.goal);
          const next = { ...prev, [id]: newVal };
          const allDone = DAILY_QUESTS.every(q => (next[q.id] ?? 0) >= q.goal);
          if (allDone) {
            setDailyCompleted(true);
            setDailyBonusExp(b => b + 500);
            setShowDailyComplete(true);
          }
          return next;
        });
      }
    };

    const addClub = (id: string, n: number) => {
      setClubCounts(prev => {
        const next = { ...prev, [id]: (prev[id] ?? 0) + n };
        const prevTotal = baseExp + Object.values(prev).reduce((a, b) => a + b, 0) + courseBonus + scoreBonus;
        const nextTotal = baseExp + Object.values(next).reduce((a, b) => a + b, 0) + courseBonus + scoreBonus;
        checkLevelUp(prevTotal, nextTotal);
        checkConquest(prevTotal, nextTotal);
        const prevPT = baseExp + Object.values(prev).reduce((a, b) => a + b, 0);
        const nextPT = baseExp + Object.values(next).reduce((a, b) => a + b, 0);
        checkCastleConquest(prevPT, nextPT);
        return next;
      });
      const dmgType = id.endsWith('_full') ? 'full' : 'half';
      damageBoss((BOSS_DMG[dmgType] ?? 1) * n);
    };

    return (
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <GrandFinaleModal visible={showGrandFinale} type={grandFinaleType} onClose={() => setShowGrandFinale(false)} />
        <BossDefeatModal
          visible={showBossDefeat} boss={bossDefeatData}
          castleTitle={getCastleTitle(conqueredCastlesNum)}
          regionCount={getConqueredCount(totalExp)}
          droppedEquipment={droppedEquipment}
          onClose={() => {
            setShowBossDefeat(false);
            const wasFinal = bossDefeatData?.isFinal ?? false;
            setBossDefeatData(null);
            setDroppedEquipment(null);
            if (wasFinal && !grandFinaleShown.current.boss) {
              grandFinaleShown.current.boss = true;
              setGrandFinaleType('boss');
              setShowGrandFinale(true);
            }
          }} />
        <CastleConquestModal visible={showCastleConquest} castle={castleConquestData}
          regionCount={getConqueredCount(totalExp)} onClose={() => {
          const wasAll = (castleConquestData as any)?.isAll ?? false;
          if (castleConquestQueue.current.length > 0) {
            setCastleConquestData(castleConquestQueue.current.shift()!);
          } else {
            setShowCastleConquest(false);
            setCastleConquestData(null);
            if (wasAll && !grandFinaleShown.current.castle) {
              grandFinaleShown.current.castle = true;
              setGrandFinaleType('castle');
              setShowGrandFinale(true);
            }
          }
        }} />
        <AchievementUnlockModal
          visible={showAchievementUnlock}
          achievement={achievementUnlockData}
          onClose={() => {
            if (achievementQueue.current.length > 0) {
              setAchievementUnlockData(achievementQueue.current.shift()!);
            } else {
              setShowAchievementUnlock(false);
              setAchievementUnlockData(null);
            }
          }} />
        <DailyCompleteModal visible={showDailyComplete} onClose={() => setShowDailyComplete(false)} />
        <LevelUpModal visible={showLvUp} lv={lvUpData} onClose={() => setShowLvUp(false)} />
        <OHRankModal visible={showOHRank} rank={ohRankData} onClose={handleOHRankClose} />
        <ScoreTitleModal visible={showScoreTitleModal} titleData={scoreTitleModalData} onClose={() => setShowScoreTitleModal(false)} />
        <ScoreInputModal visible={showScoreInput} onSubmit={handleScoreEntry} onClose={() => setShowScoreInput(false)} />
        <ConquestModal visible={showConquest} region={conquestData} onClose={() => {
          if (conquestQueue.current.length > 0) {
            const next = conquestQueue.current.shift()!;
            setConquestData(next);
            if (getConqueredCount(totalExp) >= 8) { setShowConquest(false); setShowUnification(true); }
            else setShowConquest(true);
          } else { setShowConquest(false); setConquestData(null); }
        }} />
        <ConquestModal visible={showUnification} region={conquestData} onClose={() => setShowUnification(false)} isUnification={true} />

        {screen === 'title' && (
          <Animated.View style={{ flex: 1, transform: [{ scale: titleScale }], opacity: titleOpacity }}>
            <TitleScreen
              exp={totalExp} counts={counts} onStart={goToMenu}
              latestScore={latestScore}
              courseCount={courseCount}
              courseBonus={courseBonus}
              scoreBonus={scoreBonus}
              currentScoreTitle={currentScoreTitle}
              dailyProgress={dailyProgress}
              dailyCompleted={dailyCompleted}
              golfPower={golfPower}
              totalBossReward={totalBossReward}
              equipmentPower={equipmentPower}
              equippedItem={equippedItem}
              castlePracticeTotal={castlePracticeTotal}
              totalHalf={(counts.half ?? 0) + totalHalfShots}
              totalFull={(counts.full ?? 0) + totalFullShots}
              onEnterScore={() => setShowScoreInput(true)}
              onTapOH={() => tap('onehanded', 1)}
              onTap10OH={() => tap('onehanded', 10)}
              onSubOH={() => setCounts(c => ({ ...c, onehanded: Math.max(0, c.onehanded - 1) }))}
            />
          </Animated.View>
        )}
        {screen === 'menu' && (
          <MenuScreen onNavigate={(s: Screen) => setScreen(s)} onBack={() => setScreen('title')} onEnterScore={() => setShowScoreInput(true)} />
        )}
        {screen === 'practice' && (
          <PracticeScreen
            counts={counts} clubCounts={clubCounts} scales={scales}
            onTap={tap} onTap10={(id: string) => tap(id, 10)}
            onSubCat={(id: string) => setCounts(c => ({ ...c, [id]: Math.max(0, c[id] - 1) }))}
            onAddClub={addClub}
            onSubClub={(id: string) => setClubCounts(c => ({ ...c, [id]: Math.max(0, (c[id] ?? 0) - 1) }))}
            onBack={() => setScreen('menu')}
            totalFullShots={totalFullShots}
            totalHalfShots={totalHalfShots}
            ohRank={getOHRank(counts.onehanded)}
          />
        )}
        {screen === 'status' && (
          <StatusScreen exp={totalExp} counts={counts} onBack={() => setScreen('menu')} />
        )}
        {screen === 'titles' && (
          <TitlesScreen exp={totalExp} ohCount={counts.onehanded} onBack={() => setScreen('menu')} />
        )}
        {screen === 'records' && (
          <RecordsScreen counts={counts} clubCounts={clubCounts} onBack={() => setScreen('menu')} />
        )}
        {screen === 'guide' && (
          <GuideScreen onBack={() => setScreen('menu')} />
        )}
        {screen === 'guide2' && (
          <GuideScreen2 onBack={() => setScreen('menu')} />
        )}
        {screen === 'map' && (
          <MapScreen exp={totalExp} onBack={() => setScreen('menu')} />
        )}
        {screen === 'castlemap' && (
          <CastleMapScreen practiceTotal={castlePracticeTotal} onBack={() => setScreen('menu')} />
        )}
        {screen === 'boss' && (
          <BossScreen bossProgress={bossProgress} onBack={() => setScreen('menu')} />
        )}
        {screen === 'equipment' && (
          <EquipmentScreen
            inventory={inventory}
            equipped={equipped}
            onEquip={(id: string) => setEquipped(id)}
            onBack={() => setScreen('menu')}
          />
        )}
        {screen === 'ranking' && (
          <RankingScreen
            playerPower={golfPower}
            playerTitle={getCastleTitle(conqueredCastlesNum).title}
            onBack={() => setScreen('menu')}
          />
        )}
        {screen === 'share' && (
          <ShareScreen
            golfPower={golfPower}
            castleTitle={getCastleTitle(conqueredCastlesNum).title}
            bossDefeated={bossProgress.defeatedIds.length}
            castleCount={conqueredCastlesNum}
            achievementCount={achievements.length}
            courseCount={courseCount}
            onBack={() => setScreen('menu')}
          />
        )}
        {screen === 'achievement' && (
          <AchievementScreen
            unlockedIds={achievements}
            stats={{
              practiceTotal: (counts.onehanded ?? 0) + (counts.half ?? 0) + (counts.full ?? 0)
                + Object.values(clubCounts).reduce((a: number, b: number) => a + b, 0),
              bossDefeated: bossProgress.defeatedIds.length,
              equipCount: inventory.length,
              hasSSR: inventory.some((id: string) => EQUIPMENTS.find(e => e.id === id)?.rarity === 'SSR'),
              castleCount: conqueredCastlesNum,
              golfPower,
            }}
            onBack={() => setScreen('menu')}
          />
        )}

      </View>
    );
  }