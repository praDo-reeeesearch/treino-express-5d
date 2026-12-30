/* Guia, biblioteca, divisões e troca de exercícios */
'use strict';

function buildGuideSvg(animType, equip) {
  var eq = String(equip || '').toLowerCase();
  var isMachine = eq.indexOf('máquina') !== -1 || eq.indexOf('smith') !== -1;
  var isCable = eq.indexOf('polia') !== -1;
  var isDumbbell = eq.indexOf('halter') !== -1;
  var rigOverlay = isMachine
    ? '<line class="g-guide-arrow" x1="72" y1="14" x2="72" y2="136"/><line class="g-guide-arrow" x1="148" y1="14" x2="148" y2="136"/>'
    : (isCable ? '<line class="g-guide-arrow" x1="172" y1="16" x2="172" y2="134"/><circle class="g-bench" cx="172" cy="24" r="5"/>' : '');
  var pressWeight = isDumbbell
    ? '<circle class="g-bar" cx="96" cy="68" r="5"/><circle class="g-bar" cx="114" cy="68" r="5"/>'
    : '<line class="g-bar" x1="76" y1="68" x2="134" y2="68"/><circle class="g-bar" cx="76" cy="68" r="4"/><circle class="g-bar" cx="134" cy="68" r="4"/>';

  if (animType === 'press') {
    return '<svg class="guide-svg" viewBox="0 0 220 150">' + rigOverlay +
      '<line class="g-bench" x1="40" y1="112" x2="175" y2="112"/>' +
      '<circle class="g-head" cx="62" cy="96" r="10"/>' +
      '<line class="g-body" x1="74" y1="102" x2="150" y2="102"/>' +
      '<g class="g-anim-press"><line class="g-body" x1="104" y1="100" x2="104" y2="70"/>' + pressWeight + '</g>' +
      '</svg>';
  }
  if (animType === 'ohp') {
    var ohpWeight = isDumbbell
      ? '<circle class="g-bar" cx="86" cy="54" r="5"/><circle class="g-bar" cx="134" cy="54" r="5"/>'
      : '<line class="g-bar" x1="74" y1="54" x2="146" y2="54"/>';
    return '<svg class="guide-svg" viewBox="0 0 220 150">' + rigOverlay +
      '<line class="g-bench" x1="82" y1="126" x2="138" y2="126"/>' +
      '<circle class="g-head" cx="110" cy="60" r="10"/>' +
      '<line class="g-body" x1="110" y1="72" x2="110" y2="120"/>' +
      '<g class="g-anim-ohp"><line class="g-body" x1="88" y1="78" x2="88" y2="56"/><line class="g-body" x1="132" y1="78" x2="132" y2="56"/>' + ohpWeight + '</g>' +
      '</svg>';
  }
  if (animType === 'lat') {
    return '<svg class="guide-svg" viewBox="0 0 220 150">' + rigOverlay +
      '<circle class="g-head" cx="110" cy="42" r="10"/>' +
      '<line class="g-body" x1="110" y1="54" x2="110" y2="104"/>' +
      '<line class="g-body" x1="110" y1="104" x2="96" y2="138"/><line class="g-body" x1="110" y1="104" x2="124" y2="138"/>' +
      '<g class="g-anim-lat-l"><line class="g-body" x1="100" y1="66" x2="92" y2="104"/><circle class="g-bar" cx="92" cy="106" r="4"/></g>' +
      '<g class="g-anim-lat-r"><line class="g-body" x1="120" y1="66" x2="128" y2="104"/><circle class="g-bar" cx="128" cy="106" r="4"/></g>' +
      '</svg>';
  }
  if (animType === 'pull') {
    return '<svg class="guide-svg" viewBox="0 0 220 150">' + rigOverlay +
      '<line class="g-guide-arrow" x1="110" y1="14" x2="110" y2="66"/>' +
      '<circle class="g-head" cx="110" cy="64" r="10"/>' +
      '<line class="g-body" x1="110" y1="76" x2="110" y2="126"/>' +
      '<g class="g-anim-pull"><line class="g-bar" x1="72" y1="48" x2="148" y2="48"/><line class="g-body" x1="86" y1="48" x2="104" y2="82"/><line class="g-body" x1="134" y1="48" x2="116" y2="82"/></g>' +
      '</svg>';
  }
  if (animType === 'row') {
    return '<svg class="guide-svg" viewBox="0 0 220 150">' + rigOverlay +
      '<line class="g-bench" x1="54" y1="120" x2="168" y2="120"/>' +
      '<circle class="g-head" cx="84" cy="54" r="10"/>' +
      '<line class="g-body" x1="84" y1="66" x2="84" y2="114"/><line class="g-body" x1="84" y1="114" x2="152" y2="114"/>' +
      '<g class="g-anim-row"><line class="g-body" x1="86" y1="80" x2="132" y2="80"/><line class="g-bar" x1="134" y1="68" x2="134" y2="92"/></g>' +
      '</svg>';
  }
  if (animType === 'curl') {
    return '<svg class="guide-svg" viewBox="0 0 220 150">' + rigOverlay +
      '<circle class="g-head" cx="104" cy="38" r="10"/>' +
      '<line class="g-body" x1="104" y1="50" x2="104" y2="102"/><line class="g-body" x1="104" y1="102" x2="96" y2="138"/><line class="g-body" x1="104" y1="102" x2="116" y2="138"/>' +
      '<line class="g-body" x1="106" y1="58" x2="108" y2="78"/>' +
      '<g class="g-anim-curl"><line class="g-body" x1="108" y1="78" x2="138" y2="86"/><circle class="g-bar" cx="140" cy="86" r="5"/></g>' +
      '</svg>';
  }
  if (animType === 'squat') {
    return '<svg class="guide-svg" viewBox="0 0 220 150">' + rigOverlay +
      '<line class="g-bench" x1="56" y1="136" x2="164" y2="136"/>' +
      '<g class="g-anim-squat"><circle class="g-head" cx="110" cy="34" r="10"/><line class="g-bar" x1="78" y1="48" x2="142" y2="48"/><line class="g-body" x1="110" y1="46" x2="110" y2="86"/><line class="g-body" x1="110" y1="86" x2="90" y2="110"/><line class="g-body" x1="110" y1="86" x2="130" y2="110"/></g>' +
      '</svg>';
  }
  if (animType === 'hinge') {
    return '<svg class="guide-svg" viewBox="0 0 220 150">' + rigOverlay +
      '<line class="g-bench" x1="56" y1="138" x2="164" y2="138"/>' +
      '<line class="g-body" x1="105" y1="96" x2="105" y2="136"/>' +
      '<g class="g-anim-hinge"><circle class="g-head" cx="105" cy="36" r="10"/><line class="g-body" x1="105" y1="48" x2="105" y2="96"/><line class="g-body" x1="105" y1="58" x2="124" y2="94"/><circle class="g-bar" cx="126" cy="96" r="5"/></g>' +
      '</svg>';
  }
  if (animType === 'legext') {
    return '<svg class="guide-svg" viewBox="0 0 220 150">' + rigOverlay +
      '<line class="g-bench" x1="64" y1="96" x2="124" y2="96"/>' +
      '<circle class="g-head" cx="76" cy="46" r="10"/>' +
      '<line class="g-body" x1="76" y1="58" x2="76" y2="90"/><line class="g-body" x1="76" y1="90" x2="118" y2="86"/>' +
      '<g class="g-anim-legext"><line class="g-body" x1="118" y1="86" x2="118" y2="126"/><circle class="g-bar" cx="120" cy="126" r="5"/></g>' +
      '</svg>';
  }
  if (animType === 'calf') {
    return '<svg class="guide-svg" viewBox="0 0 220 150">' + rigOverlay +
      '<line class="g-bench" x1="84" y1="136" x2="136" y2="136"/>' +
      '<g class="g-anim-calf"><circle class="g-head" cx="110" cy="36" r="10"/><line class="g-body" x1="110" y1="48" x2="110" y2="126"/><line class="g-bar" x1="94" y1="128" x2="126" y2="128"/></g>' +
      '</svg>';
  }
  if (animType === 'hip') {
    return '<svg class="guide-svg" viewBox="0 0 220 150">' + rigOverlay +
      '<line class="g-bench" x1="48" y1="126" x2="176" y2="126"/>' +
      '<g class="g-anim-hip"><circle class="g-head" cx="68" cy="96" r="9"/><line class="g-body" x1="78" y1="104" x2="134" y2="104"/><line class="g-body" x1="134" y1="104" x2="146" y2="126"/><circle class="g-bar" cx="112" cy="102" r="5"/></g>' +
      '</svg>';
  }
  return '<svg class="guide-svg" viewBox="0 0 220 150">' + rigOverlay +
    '<line class="g-bench" x1="44" y1="124" x2="176" y2="124"/>' +
    '<circle class="g-head" cx="66" cy="108" r="9"/>' +
    '<line class="g-body" x1="76" y1="112" x2="105" y2="112"/>' +
    '<g class="g-anim-core"><line class="g-body" x1="105" y1="112" x2="156" y2="112"/><circle class="g-bar" cx="156" cy="112" r="4"/></g>' +
    '</svg>';
}

var EXERCISE_LIBRARY = {
  'Peito': [
    { name: 'Supino inclinado', minReps: 8, maxReps: 10, restSec: 90, step: 2, weight: 20, anim: 'press' },
    { name: 'Supino reto', minReps: 8, maxReps: 10, restSec: 90, step: 2, weight: 22, anim: 'press' },
    { name: 'Supino declinado', minReps: 8, maxReps: 10, restSec: 90, step: 2, weight: 20, anim: 'press' },
    { name: 'Supino máquina articulado', minReps: 8, maxReps: 12, restSec: 90, step: 2.5, weight: 30, anim: 'press' },
    { name: 'Crucifixo inclinado (halteres)', minReps: 10, maxReps: 12, restSec: 60, step: 1, weight: 12, anim: 'press' },
    { name: 'Peck Deck / Voador', minReps: 10, maxReps: 15, restSec: 60, step: 2.5, weight: 35, anim: 'press' },
    { name: 'Crossover polia alta', minReps: 12, maxReps: 15, restSec: 60, step: 2.5, weight: 15, anim: 'press' },
    { name: 'Crossover polia baixa', minReps: 12, maxReps: 15, restSec: 60, step: 2.5, weight: 12, anim: 'press' },
    { name: 'Flexão de braço', minReps: 12, maxReps: 20, restSec: 60, step: 1, weight: 0, anim: 'press' },
    { name: 'Pullover com halter', minReps: 10, maxReps: 12, restSec: 60, step: 2, weight: 18, anim: 'press' }
  ],
  'Costas': [
    { name: 'Puxada alta aberta', minReps: 8, maxReps: 10, restSec: 90, step: 2.5, weight: 45, anim: 'pull' },
    { name: 'Puxada triângulo', minReps: 8, maxReps: 10, restSec: 90, step: 2.5, weight: 45, anim: 'pull' },
    { name: 'Puxada supinada', minReps: 8, maxReps: 10, restSec: 90, step: 2.5, weight: 40, anim: 'pull' },
    { name: 'Barra fixa (livre / graviton)', minReps: 6, maxReps: 10, restSec: 120, step: 2.5, weight: 0, anim: 'pull' },
    { name: 'Remada baixa triângulo', minReps: 8, maxReps: 10, restSec: 90, step: 2.5, weight: 40, anim: 'row' },
    { name: 'Remada curvada (barra)', minReps: 8, maxReps: 10, restSec: 90, step: 2.5, weight: 35, anim: 'row' },
    { name: 'Remada cavalinho', minReps: 8, maxReps: 10, restSec: 90, step: 2.5, weight: 35, anim: 'row' },
    { name: 'Remada unilateral (serrote)', minReps: 8, maxReps: 12, restSec: 60, step: 2, weight: 18, anim: 'row' },
    { name: 'Remada máquina articulada', minReps: 10, maxReps: 12, restSec: 90, step: 2.5, weight: 40, anim: 'row' },
    { name: 'Pulldown braço reto (corda)', minReps: 12, maxReps: 15, restSec: 60, step: 2.5, weight: 20, anim: 'pull' }
  ],
  'Ombro': [
    { name: 'Desenvolvimento com halteres', minReps: 8, maxReps: 10, restSec: 90, step: 2, weight: 14, anim: 'ohp' },
    { name: 'Desenvolvimento militar (barra)', minReps: 6, maxReps: 10, restSec: 120, step: 2, weight: 25, anim: 'ohp' },
    { name: 'Desenvolvimento máquina', minReps: 8, maxReps: 12, restSec: 90, step: 2.5, weight: 25, anim: 'ohp' },
    { name: 'Elevação lateral (halteres)', minReps: 12, maxReps: 15, restSec: 60, step: 1, weight: 8, anim: 'lat' },
    { name: 'Elevação lateral na polia', minReps: 12, maxReps: 15, restSec: 60, step: 1, weight: 7.5, anim: 'lat' },
    { name: 'Elevação frontal', minReps: 10, maxReps: 12, restSec: 60, step: 1, weight: 8, anim: 'lat' },
    { name: 'Face pull na polia', minReps: 12, maxReps: 15, restSec: 60, step: 2.5, weight: 15, anim: 'row' },
    { name: 'Crucifixo inverso', minReps: 12, maxReps: 15, restSec: 60, step: 1, weight: 8, anim: 'row' }
  ],
  'Braços': [
    { name: 'Tríceps corda', minReps: 10, maxReps: 12, restSec: 60, step: 2.5, weight: 20, anim: 'pull' },
    { name: 'Tríceps barra reta / W', minReps: 10, maxReps: 12, restSec: 60, step: 2.5, weight: 25, anim: 'pull' },
    { name: 'Tríceps testa', minReps: 8, maxReps: 12, restSec: 60, step: 2, weight: 16, anim: 'press' },
    { name: 'Tríceps francês', minReps: 10, maxReps: 12, restSec: 60, step: 2, weight: 14, anim: 'ohp' },
    { name: 'Paralelas / Mergulho', minReps: 8, maxReps: 12, restSec: 90, step: 2.5, weight: 0, anim: 'press' },
    { name: 'Rosca direta (barra / W)', minReps: 8, maxReps: 12, restSec: 60, step: 1, weight: 14, anim: 'curl' },
    { name: 'Rosca alternada (halteres)', minReps: 10, maxReps: 12, restSec: 60, step: 1, weight: 10, anim: 'curl' },
    { name: 'Rosca martelo', minReps: 10, maxReps: 12, restSec: 60, step: 1, weight: 12, anim: 'curl' },
    { name: 'Rosca Scott', minReps: 8, maxReps: 12, restSec: 60, step: 1, weight: 15, anim: 'curl' },
    { name: 'Rosca inclinada 45°', minReps: 10, maxReps: 12, restSec: 60, step: 1, weight: 10, anim: 'curl' },
    { name: 'Rosca concentrada', minReps: 10, maxReps: 12, restSec: 60, step: 1, weight: 10, anim: 'curl' },
    { name: 'Rosca na polia baixa', minReps: 10, maxReps: 15, restSec: 60, step: 2.5, weight: 20, anim: 'curl' }
  ],
  'Pernas': [
    { name: 'Agachamento livre', minReps: 6, maxReps: 10, restSec: 120, step: 5, weight: 60, anim: 'squat' },
    { name: 'Agachamento Smith', minReps: 8, maxReps: 10, restSec: 120, step: 5, weight: 50, anim: 'squat' },
    { name: 'Leg press 45°', minReps: 8, maxReps: 12, restSec: 120, step: 10, weight: 120, anim: 'squat' },
    { name: 'Hack machine', minReps: 8, maxReps: 10, restSec: 120, step: 5, weight: 60, anim: 'squat' },
    { name: 'Cadeira extensora', minReps: 12, maxReps: 15, restSec: 60, step: 2.5, weight: 40, anim: 'legext' },
    { name: 'Agachamento búlgaro', minReps: 8, maxReps: 10, restSec: 90, step: 2, weight: 16, anim: 'squat' },
    { name: 'Afundo / Passada', minReps: 10, maxReps: 12, restSec: 90, step: 2, weight: 14, anim: 'squat' },
    { name: 'Stiff / Terra romeno', minReps: 8, maxReps: 10, restSec: 120, step: 5, weight: 40, anim: 'hinge' },
    { name: 'Mesa flexora', minReps: 10, maxReps: 12, restSec: 60, step: 2.5, weight: 35, anim: 'legext' },
    { name: 'Cadeira flexora', minReps: 10, maxReps: 12, restSec: 60, step: 2.5, weight: 40, anim: 'legext' },
    { name: 'Elevação pélvica (Hip Thrust)', minReps: 8, maxReps: 12, restSec: 90, step: 5, weight: 60, anim: 'hip' },
    { name: 'Cadeira abdutora', minReps: 12, maxReps: 15, restSec: 60, step: 5, weight: 50, anim: 'hip' },
    { name: 'Panturrilha em pé', minReps: 12, maxReps: 15, restSec: 60, step: 2.5, weight: 50, anim: 'calf' },
    { name: 'Panturrilha sentado', minReps: 12, maxReps: 15, restSec: 60, step: 2.5, weight: 35, anim: 'calf' }
  ],
  'Core': [
    { name: 'Abdominal infra', minReps: 12, maxReps: 15, restSec: 60, step: 1, weight: 0, anim: 'core' },
    { name: 'Prancha isométrica', minReps: 30, maxReps: 60, restSec: 60, step: 5, weight: 0, anim: 'core' },
    { name: 'Abdominal na polia (crunch)', minReps: 12, maxReps: 15, restSec: 60, step: 2.5, weight: 25, anim: 'core' },
    { name: 'Abdominal máquina', minReps: 12, maxReps: 15, restSec: 60, step: 2.5, weight: 30, anim: 'core' },
    { name: 'Elevação de pernas na barra', minReps: 10, maxReps: 15, restSec: 60, step: 1, weight: 0, anim: 'core' }
  ]
};

function makeEx(id, name, minR, maxR, rest, step, weight, anim) {
  return {
    id: id, name: name, minReps: minR, maxReps: maxR,
    restOptions: rest >= 90 ? [90, 120] : [60], restSec: rest,
    step: step, weight: weight, anim: anim || 'press',
    sets: [{ reps: minR, done: false, weight: weight }, { reps: minR, done: false, weight: weight }, { reps: minR, done: false, weight: weight }]
  };
}

var WORKOUT_SPLITS = [
  {
    id: 'pplul',
    name: 'PPLUL Express (Padrão)',
    desc: 'Empurrar · Puxar · Pernas A · Superiores · Pernas B (equilibrado 5 dias)',
    build: function () { return clone(INITIAL_DAYS); }
  },
  {
    id: 'abcde',
    name: 'ABCDE Clássico (1 grupo/dia)',
    desc: 'Peito · Costas · Pernas · Ombro & Core · Braços (foco máximo por músculo)',
    build: function () {
      return [
        { id: 0, short: 'Dia 1', title: 'Peito', subtitle: 'Peitoral Completo', treadmillTip: INITIAL_DAYS[0].treadmillTip, exercises: [
          makeEx('a1e1', 'Supino inclinado', 8, 10, 90, 2, 20, 'press'),
          makeEx('a1e2', 'Supino reto', 8, 10, 90, 2, 22, 'press'),
          makeEx('a1e3', 'Peck Deck / Voador', 10, 15, 60, 2.5, 35, 'press'),
          makeEx('a1e4', 'Crossover polia alta', 12, 15, 60, 2.5, 15, 'press')
        ]},
        { id: 1, short: 'Dia 2', title: 'Costas', subtitle: 'Dorsal e Espessura', treadmillTip: INITIAL_DAYS[1].treadmillTip, exercises: [
          makeEx('a2e1', 'Puxada alta aberta', 8, 10, 90, 2.5, 45, 'pull'),
          makeEx('a2e2', 'Remada curvada (barra)', 8, 10, 90, 2.5, 35, 'row'),
          makeEx('a2e3', 'Remada baixa triângulo', 10, 12, 90, 2.5, 40, 'row'),
          makeEx('a2e4', 'Pulldown braço reto (corda)', 12, 15, 60, 2.5, 20, 'pull')
        ]},
        { id: 2, short: 'Dia 3', title: 'Pernas', subtitle: 'Quadríceps, Posterior e Panturrilha', treadmillTip: INITIAL_DAYS[2].treadmillTip, exercises: [
          makeEx('a3e1', 'Agachamento livre', 6, 10, 120, 5, 60, 'squat'),
          makeEx('a3e2', 'Leg press 45°', 8, 12, 120, 10, 120, 'squat'),
          makeEx('a3e3', 'Mesa flexora', 10, 12, 60, 2.5, 35, 'legext'),
          makeEx('a3e4', 'Panturrilha em pé', 12, 15, 60, 2.5, 50, 'calf')
        ]},
        { id: 3, short: 'Dia 4', title: 'Ombro & Core', subtitle: 'Deltoides 3D + Abdômen', treadmillTip: INITIAL_DAYS[3].treadmillTip, exercises: [
          makeEx('a4e1', 'Desenvolvimento com halteres', 8, 10, 90, 2, 14, 'ohp'),
          makeEx('a4e2', 'Elevação lateral (halteres)', 12, 15, 60, 1, 8, 'lat'),
          makeEx('a4e3', 'Face pull na polia', 12, 15, 60, 2.5, 15, 'row'),
          makeEx('a4e4', 'Abdominal na polia (crunch)', 12, 15, 60, 2.5, 25, 'core')
        ]},
        { id: 4, short: 'Dia 5', title: 'Braços', subtitle: 'Bíceps e Tríceps', treadmillTip: INITIAL_DAYS[4].treadmillTip, exercises: [
          makeEx('a5e1', 'Rosca direta (barra / W)', 8, 12, 60, 1, 14, 'curl'),
          makeEx('a5e2', 'Tríceps testa', 8, 12, 60, 2, 16, 'press'),
          makeEx('a5e3', 'Rosca martelo', 10, 12, 60, 1, 12, 'curl'),
          makeEx('a5e4', 'Tríceps corda', 10, 12, 60, 2.5, 20, 'pull')
        ]}
      ];
    }
  },
  {
    id: 'ulfull',
    name: 'Upper / Lower + Full Body',
    desc: 'Superiores A · Inferiores A · Superiores B · Inferiores B · Full Body Express',
    build: function () {
      return [
        { id: 0, short: 'Dia 1', title: 'Superiores A', subtitle: 'Foco Peito e Costas', treadmillTip: INITIAL_DAYS[0].treadmillTip, exercises: [
          makeEx('u1e1', 'Supino reto', 8, 10, 90, 2, 22, 'press'),
          makeEx('u1e2', 'Puxada alta aberta', 8, 10, 90, 2.5, 45, 'pull'),
          makeEx('u1e3', 'Desenvolvimento com halteres', 8, 10, 90, 2, 14, 'ohp'),
          makeEx('u1e4', 'Tríceps corda', 10, 12, 60, 2.5, 20, 'pull')
        ]},
        { id: 1, short: 'Dia 2', title: 'Inferiores A', subtitle: 'Foco Quadríceps', treadmillTip: INITIAL_DAYS[2].treadmillTip, exercises: [
          makeEx('u2e1', 'Agachamento livre', 6, 10, 120, 5, 60, 'squat'),
          makeEx('u2e2', 'Leg press 45°', 10, 12, 90, 10, 120, 'squat'),
          makeEx('u2e3', 'Cadeira extensora', 12, 15, 60, 2.5, 40, 'legext'),
          makeEx('u2e4', 'Panturrilha em pé', 12, 15, 60, 2.5, 50, 'calf')
        ]},
        { id: 2, short: 'Dia 3', title: 'Superiores B', subtitle: 'Foco Costas e Ombros', treadmillTip: INITIAL_DAYS[1].treadmillTip, exercises: [
          makeEx('u3e1', 'Remada curvada (barra)', 8, 10, 90, 2.5, 35, 'row'),
          makeEx('u3e2', 'Supino inclinado', 8, 10, 90, 2, 20, 'press'),
          makeEx('u3e3', 'Elevação lateral (halteres)', 12, 15, 60, 1, 8, 'lat'),
          makeEx('u3e4', 'Rosca direta (barra / W)', 10, 12, 60, 1, 14, 'curl')
        ]},
        { id: 3, short: 'Dia 4', title: 'Inferiores B', subtitle: 'Foco Posterior e Glúteo', treadmillTip: INITIAL_DAYS[4].treadmillTip, exercises: [
          makeEx('u4e1', 'Stiff / Terra romeno', 8, 10, 120, 5, 40, 'hinge'),
          makeEx('u4e2', 'Elevação pélvica (Hip Thrust)', 8, 12, 90, 5, 60, 'hip'),
          makeEx('u4e3', 'Mesa flexora', 10, 12, 60, 2.5, 35, 'legext'),
          makeEx('u4e4', 'Abdominal infra', 12, 15, 60, 1, 0, 'core')
        ]},
        { id: 4, short: 'Dia 5', title: 'Full Body', subtitle: 'Corpo Inteiro Express', treadmillTip: INITIAL_DAYS[3].treadmillTip, exercises: [
          makeEx('u5e1', 'Agachamento búlgaro', 8, 10, 90, 2, 16, 'squat'),
          makeEx('u5e2', 'Supino máquina articulado', 10, 12, 90, 2.5, 30, 'press'),
          makeEx('u5e3', 'Remada baixa triângulo', 10, 12, 90, 2.5, 40, 'row'),
          makeEx('u5e4', 'Elevação lateral na polia', 12, 15, 60, 1, 7.5, 'lat')
        ]}
      ];
    }
  },
  {
    id: 'forca',
    name: 'Foco Força & Compostos',
    desc: 'Cargas mais altas (6–8 reps) nos movimentos principais para progressão rápida',
    build: function () {
      return [
        { id: 0, short: 'Dia 1', title: 'Empurrar Força', subtitle: 'Supino e Desenvolvimento', treadmillTip: INITIAL_DAYS[0].treadmillTip, exercises: [
          makeEx('f1e1', 'Supino reto', 6, 8, 120, 2.5, 25, 'press'),
          makeEx('f1e2', 'Desenvolvimento militar (barra)', 6, 8, 120, 2, 25, 'ohp'),
          makeEx('f1e3', 'Paralelas / Mergulho', 8, 10, 90, 2.5, 0, 'press'),
          makeEx('f1e4', 'Elevação lateral (halteres)', 12, 15, 60, 1, 8, 'lat')
        ]},
        { id: 1, short: 'Dia 2', title: 'Puxar Força', subtitle: 'Barra Fixa e Remada Pesada', treadmillTip: INITIAL_DAYS[1].treadmillTip, exercises: [
          makeEx('f2e1', 'Barra fixa (livre / graviton)', 6, 8, 120, 2.5, 0, 'pull'),
          makeEx('f2e2', 'Remada curvada (barra)', 6, 8, 120, 2.5, 40, 'row'),
          makeEx('f2e3', 'Face pull na polia', 12, 15, 60, 2.5, 15, 'row'),
          makeEx('f2e4', 'Rosca direta (barra / W)', 8, 10, 60, 1, 15, 'curl')
        ]},
        { id: 2, short: 'Dia 3', title: 'Agachamento', subtitle: 'Força de Quadríceps', treadmillTip: INITIAL_DAYS[2].treadmillTip, exercises: [
          makeEx('f3e1', 'Agachamento livre', 6, 8, 120, 5, 70, 'squat'),
          makeEx('f3e2', 'Leg press 45°', 8, 10, 120, 10, 130, 'squat'),
          makeEx('f3e3', 'Cadeira flexora', 10, 12, 60, 2.5, 40, 'legext'),
          makeEx('f3e4', 'Panturrilha em pé', 12, 15, 60, 2.5, 55, 'calf')
        ]},
        { id: 3, short: 'Dia 4', title: 'Superiores Pesado', subtitle: 'Inclinado + Cavalinho', treadmillTip: INITIAL_DAYS[3].treadmillTip, exercises: [
          makeEx('f4e1', 'Supino inclinado', 6, 8, 120, 2, 22, 'press'),
          makeEx('f4e2', 'Remada cavalinho', 6, 8, 120, 2.5, 40, 'row'),
          makeEx('f4e3', 'Tríceps testa', 8, 10, 60, 2, 18, 'press'),
          makeEx('f4e4', 'Rosca martelo', 8, 10, 60, 1, 14, 'curl')
        ]},
        { id: 4, short: 'Dia 5', title: 'Posterior Força', subtitle: 'Terra Romeno e Glúteo', treadmillTip: INITIAL_DAYS[4].treadmillTip, exercises: [
          makeEx('f5e1', 'Stiff / Terra romeno', 6, 8, 120, 5, 50, 'hinge'),
          makeEx('f5e2', 'Elevação pélvica (Hip Thrust)', 8, 10, 120, 5, 70, 'hip'),
          makeEx('f5e3', 'Agachamento búlgaro', 8, 10, 90, 2, 18, 'squat'),
          makeEx('f5e4', 'Prancha isométrica', 40, 60, 60, 5, 0, 'core')
        ]}
      ];
    }
  }
];

var activeLibGroup = 'Peito';

var _activeVoiceRec = null;
function startVoiceInput(onText, btnId) {
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    toast('Reconhecimento de voz não suportado neste navegador');
    return;
  }
  try {
    if (_activeVoiceRec) {
      try { _activeVoiceRec.stop(); } catch (e) {}
      _activeVoiceRec = null;
      return;
    }
    var rec = new SR();
    rec.lang = 'pt-BR';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    _activeVoiceRec = rec;
    var btn = btnId ? document.getElementById(btnId) : null;
    if (btn) { btn.dataset.origText = btn.textContent; btn.textContent = '🔴'; }
    toast('Ouvindo... pode falar!');
    rec.onresult = function (ev) {
      var txt = (ev && ev.results && ev.results[0] && ev.results[0][0] && ev.results[0][0].transcript) || '';
      txt = String(txt).trim();
      if (txt && typeof onText === 'function') onText(txt);
    };
    rec.onerror = function (ev) {
      var code = ev && ev.error ? ev.error : 'erro';
      if (code !== 'aborted') toast('Voz: ' + (code === 'not-allowed' ? 'permissão de microfone negada' : code));
    };
    rec.onend = function () {
      _activeVoiceRec = null;
      if (btn && btn.dataset.origText) btn.textContent = btn.dataset.origText;
    };
    rec.start();
  } catch (e) {
    _activeVoiceRec = null;
    toast('Erro ao iniciar microfone');
  }
}

window.voiceManaSensei = function () {
  startVoiceInput(function (txt) {
    var inp = document.getElementById('senseiInput');
    if (inp) inp.value = txt;
    askManaSensei(txt);
  }, 'senseiMicBtn');
};

window.voiceRunBlocks = function () {
  startVoiceInput(function (txt) {
    // Extrai pares "X minutos a Y km/h" (ex.: "3 minutos a 6 km/h, 5 minutos a 10 km/h")
    var norm = txt.toLowerCase().replace(/,/g, '.');
    var re = /(\d+(?:\.\d+)?)\s*(?:min(?:utos?)?|m)\s*(?:a|em|no|na|de|com|por)?\s*(\d+(?:\.\d+)?)/g;
    var parsed = [];
    var m;
    while ((m = re.exec(norm)) !== null) {
      var mins = parseFloat(m[1]);
      var spd = parseFloat(m[2]);
      if (mins > 0 && spd > 0 && spd <= 30) parsed.push({ min: mins, speed: Number(spd.toFixed(1)) });
    }
    if (!parsed.length) {
      toast('Não entendi as etapas. Ex.: "3 minutos a 6, 5 minutos a 10"');
      return;
    }
    var rs = getRunSpecCfg();
    rs.blocks = parsed;
    saveState();
    toast(parsed.length + ' etapa(s) criada(s) por voz!');
    openRunBlocksSheet();
  }, 'blocksMicBtn');
};

var activeLibSearch = '';
window.voiceLibSearch = function (exIdx, isAddMode) {
  startVoiceInput(function (txt) {
    activeLibSearch = txt;
    openExerciseLibrarySheet(exIdx, !!isAddMode);
  }, 'libMicBtn');
};
window.onLibSearchInput = function (val, exIdx, isAddMode) {
  activeLibSearch = String(val || '');
  renderLibFilteredList(exIdx, !!isAddMode);
};

function renderLibFilteredList(exIdx, isAddMode) {
  var box = document.getElementById('libItemsContainer');
  if (!box) return;
  var addFlag = isAddMode ? 'true' : 'false';
  var q = String(activeLibSearch || '').trim().toLowerCase();
  var rows = [];
  if (q) {
    Object.keys(EXERCISE_LIBRARY).forEach(function (grp) {
      (EXERCISE_LIBRARY[grp] || []).forEach(function (it, idx) {
        if (it.name.toLowerCase().indexOf(q) !== -1 || (it.primary && it.primary.toLowerCase().indexOf(q) !== -1)) {
          rows.push({ grp: grp, idx: idx, it: it });
        }
      });
    });
  } else {
    (EXERCISE_LIBRARY[activeLibGroup] || []).forEach(function (it, idx) {
      rows.push({ grp: activeLibGroup, idx: idx, it: it });
    });
  }
  if (!rows.length) {
    box.innerHTML = '<div style="padding:16px;text-align:center;color:var(--muted);font-size:12px;">Nenhum exercício encontrado para "' + escHtml(q) + '"</div>';
    return;
  }
  box.innerHTML = rows.slice(0, 80).map(function (r) {
    return '<button class="lib-item" onclick="pickLibraryExercise(' + exIdx + ',\'' + r.grp + '\',' + r.idx + ',' + addFlag + ')">' +
      '<div><div class="lib-item-name">' + escHtml(r.it.name) + '</div><div class="lib-item-meta">' + escHtml(r.grp) + ' · 3 × ' + r.it.minReps + '–' + r.it.maxReps + ' · ' + r.it.restSec + 's</div></div>' +
      '<span style="font-size:11px;color:var(--accent);font-weight:700;">' + (isAddMode ? 'Adicionar' : 'Escolher') + '</span>' +
      '</button>';
  }).join('');
}

function openExerciseLibrarySheet(exIdx, isAddMode) {
  var groups = Object.keys(EXERCISE_LIBRARY);
  if (groups.indexOf(activeLibGroup) === -1) activeLibGroup = groups[0];
  var addFlag = isAddMode ? 'true' : 'false';
  var searchHtml =
    '<div style="display:flex;gap:8px;align-items:center;margin-bottom:10px;">' +
    '<input class="fluid-input" id="libSearchInput" style="font-size:13px;padding:8px 10px;" placeholder="Buscar exercício ou falar no mic..." value="' + escHtml(activeLibSearch) + '" oninput="onLibSearchInput(this.value,' + exIdx + ',' + addFlag + ')" />' +
    '<button class="secondary-btn" id="libMicBtn" style="width:42px;height:38px;padding:0;flex-shrink:0;font-size:16px;" onclick="voiceLibSearch(' + exIdx + ',' + addFlag + ')" title="Falar exercício">🎙️</button>' +
    '</div>';
  var tabsHtml = '<div class="lib-tabs">' + groups.map(function (g) {
    return '<button class="lib-tab' + (g === activeLibGroup ? ' active' : '') + '" onclick="switchLibGroup(\'' + g + '\',' + exIdx + ',' + addFlag + ')">' + escHtml(g) + '</button>';
  }).join('') + '</div>';
  openSheet(
    '<div class="sheet-title">' + (isAddMode ? 'Adicionar Exercício' : 'Biblioteca de Exercícios') + '</div>' +
    searchHtml +
    tabsHtml +
    '<div id="libItemsContainer"></div>'
  );
  renderLibFilteredList(exIdx, !!isAddMode);
}

function switchLibGroup(group, exIdx, isAddMode) {
  activeLibGroup = group;
  openExerciseLibrarySheet(exIdx, !!isAddMode);
}

function getEquipOptionsFor(name, anim) {
  var n = String(name || '').toLowerCase();
  if (n.indexOf('prancha') !== -1 || n.indexOf('flexão') !== -1 || n.indexOf('paralelas') !== -1) return ['Peso Corporal'];
  if (n.indexOf('peck deck') !== -1 || n.indexOf('extensora') !== -1 || n.indexOf('flexora') !== -1 || n.indexOf('abdutora') !== -1 || n.indexOf('hack') !== -1 || n.indexOf('leg press') !== -1) return ['Máquina'];
  if (n.indexOf('crossover') !== -1 || n.indexOf('pulldown') !== -1 || n.indexOf('face pull') !== -1 || n.indexOf('corda') !== -1 || n.indexOf('polia') !== -1) return ['Polia'];
  if (anim === 'press') return ['Barra', 'Halter', 'Máquina', 'Smith'];
  if (anim === 'ohp') return ['Halter', 'Barra', 'Máquina', 'Smith'];
  if (anim === 'lat') return ['Halter', 'Polia', 'Máquina'];
  if (anim === 'pull') return ['Polia', 'Máquina', 'Barra'];
  if (anim === 'row') return ['Polia', 'Barra', 'Halter', 'Máquina'];
  if (anim === 'curl') return ['Barra', 'Halter', 'Polia', 'Máquina'];
  if (anim === 'squat') return ['Barra', 'Smith', 'Halter', 'Máquina'];
  if (anim === 'hinge') return ['Barra', 'Halter', 'Smith'];
  if (anim === 'calf') return ['Máquina', 'Smith', 'Halter'];
  if (anim === 'hip') return ['Barra', 'Máquina', 'Smith'];
  return ['Peso Corporal', 'Polia', 'Máquina'];
}

var EQUIP_GUIDE_TIPS = {
  'Barra': 'Com barra livre: mantenha a pegada simétrica, core travado e trajetória controlada para máxima progressão de carga.',
  'Halter': 'Com halteres: aproveite a maior amplitude e corrija desequilíbrios entre os lados mantendo os punhos firmes.',
  'Máquina': 'Na máquina: ajuste a altura do banco e o eixo de rotação ao seu corpo; ótimo para levar a série próximo à falha com segurança.',
  'Smith': 'No Smith: aproveite a trajetória guiada para posicionar os pés com precisão e focar 100% na contração do músculo alvo.',
  'Polia': 'Na polia: mantenha o cabo sempre tensionado do início ao fim da repetição sem deixar as placas baterem.',
  'Peso Corporal': 'Com peso corporal: controle o tempo sob tensão (descida lenta) e mantenha o core alinhado durante toda a série.'
};

function openEquipPickerSheet(exIdx, group, itemIdx, isAddMode) {
  var tpl = (EXERCISE_LIBRARY[group] || [])[itemIdx];
  if (!tpl) return;
  var opts = getEquipOptionsFor(tpl.name, tpl.anim);
  if (opts.length <= 1) {
    applyLibraryExerciseWithEquip(exIdx, group, itemIdx, isAddMode, opts[0] || '');
    return;
  }
  var addFlag = isAddMode ? 'true' : 'false';
  var btnsHtml = opts.map(function (eq) {
    return '<button class="lib-item" onclick="applyLibraryExerciseWithEquip(' + exIdx + ',\'' + group + '\',' + itemIdx + ',' + addFlag + ',\'' + escHtml(eq) + '\')">' +
      '<div><div class="lib-item-name">' + escHtml(eq) + '</div><div class="lib-item-meta">' + escHtml(EQUIP_GUIDE_TIPS[eq] || '') + '</div></div>' +
      '<span style="font-size:11px;color:var(--accent);font-weight:700;">Usar</span>' +
      '</button>';
  }).join('');
  openSheet(
    '<div class="sheet-title">' + escHtml(tpl.name) + '</div>' +
    '<div class="sheet-sub">Como você vai executar este exercício? O guia e a animação se adaptam automaticamente.</div>' +
    '<div>' + btnsHtml + '</div>'
  );
}

function pickLibraryExercise(exIdx, group, itemIdx, isAddMode) {
  openEquipPickerSheet(exIdx, group, itemIdx, isAddMode);
}

var SWAP_META_KEYS = ['slug', 'primary', 'synergists', 'force', 'mechanic'];

// Foto, músculos e padrão vêm do exercício novo; os do anterior são apagados
function setExerciseMeta(ex, item) {
  SWAP_META_KEYS.forEach(function (k) {
    if (item[k]) ex[k] = clone(item[k]); else delete ex[k];
  });
}

// Recordes e gráfico do exercício antigo não valem para o novo
function resetExerciseIdentity(ex) {
  ex.id = 'c_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5);
  delete ex._origSnapshot;
}

function clearExerciseRecords(ex) {
  delete ex.prWeight;
  delete ex.prBefore;
  delete ex.lastRecord;
}

// Desfaz a troca "Só hoje" ao finalizar o treino
function restoreSwappedExercise(ex) {
  var snap = ex._origSnapshot;
  delete ex._origSnapshot;
  if (!snap) return;
  if (Array.isArray(snap.sets)) {
    clearExerciseRecords(ex);
    SWAP_META_KEYS.concat('anim', 'equip').forEach(function (k) { delete ex[k]; });
    delete snap.bisetGroup;
  }
  Object.keys(snap).forEach(function (k) { ex[k] = snap[k]; });
  ex.sets.forEach(function (s) { s.done = false; });
}

function applyLibraryExerciseWithEquip(exIdx, group, itemIdx, isAddMode, equip) {
  var tpl = (EXERCISE_LIBRARY[group] || [])[itemIdx];
  if (!tpl) return;
  var day = state.days[state.activeDay];
  if (isAddMode) {
    var newId = 'c_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5);
    var newEx = makeEx(newId, tpl.name, tpl.minReps, tpl.maxReps, tpl.restSec, tpl.step, tpl.weight, tpl.anim);
    newEx.equip = equip || '';
    setExerciseMeta(newEx, tpl);
    day.exercises.push(newEx);
    expandedEx = day.exercises.length - 1;
    saveState(); renderWorkout(); closeSheet();
    toast('Adicionado: ' + tpl.name + (equip ? (' (' + equip + ')') : ''));
    return;
  }
  var ex = day.exercises[exIdx];
  if (ex.name !== tpl.name) {
    resetExerciseIdentity(ex);
    clearExerciseRecords(ex);
  }
  setExerciseMeta(ex, tpl);
  ex.name = tpl.name;
  ex.minReps = tpl.minReps;
  ex.maxReps = tpl.maxReps;
  ex.restSec = tpl.restSec;
  ex.restOptions = tpl.restSec >= 90 ? [90, 120] : [60];
  ex.step = tpl.step;
  ex.weight = tpl.weight;
  ex.anim = tpl.anim;
  ex.equip = equip || '';
  ex.sets.forEach(function (s) { s.reps = tpl.minReps; s.weight = tpl.weight; s.done = false; });
  saveState(); renderWorkout(); closeSheet();
  toast('Exercício: ' + tpl.name + (equip ? (' · ' + equip) : ''));
}

function openWorkoutSplitSheet() {
  var day = state.days[state.activeDay];
  var curSplit = state.splitId || 'pplul';
  var exManageHtml = day.exercises.map(function (ex, idx) {
    return '<div class="lib-item" style="padding:8px 2px;">' +
      '<div class="lib-item-name" style="font-size:13px;">' + escHtml(ex.name) + '</div>' +
      '<div style="display:inline-flex;gap:6px;flex-shrink:0;">' +
      (idx > 0 ? '<button class="cap-btn" style="padding:0 9px;" onclick="moveExercise(' + idx + ',-1)">↑</button>' : '') +
      (idx < day.exercises.length - 1 ? '<button class="cap-btn" style="padding:0 9px;" onclick="moveExercise(' + idx + ',1)">↓</button>' : '') +
      (day.exercises.length > 1 ? '<button class="cap-btn" style="padding:0 9px;color:var(--danger);" onclick="removeExercise(' + idx + ')">×</button>' : '') +
      '</div></div>';
  }).join('');

  var primMap = {}, synMap = {}, totalDaySets = 0;
  day.exercises.forEach(function (ex) {
    var b = getExerciseBiomech(ex);
    var nSets = ex.sets ? ex.sets.length : 3;
    totalDaySets += nSets;
    primMap[b.primary] = (primMap[b.primary] || 0) + nSets;
    (b.synergists || []).forEach(function (sy) { synMap[sy] = (synMap[sy] || 0) + Math.round(nSets * 0.5); });
  });
  var synSummary = '<div style="padding:10px 12px;margin-bottom:12px;border-radius:12px;background:rgba(var(--accent-rgb),0.10);border:1px solid rgba(var(--accent-rgb),0.32);font-size:11px;line-height:1.45;">' +
    '<div style="font-weight:700;color:var(--accent);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:3px;">Sinergia do ' + escHtml(day.short) + ' · ' + totalDaySets + ' séries</div>' +
    '<div style="color:#ffffff;"><b>Alvos:</b> ' + Object.keys(primMap).map(function (k) { return escHtml(k) + ' (' + primMap[k] + 's)'; }).join(' · ') + '</div>' +
    (Object.keys(synMap).length ? '<div style="color:var(--muted);margin-top:2px;"><b>Sinergistas:</b> ' + Object.keys(synMap).join(', ') + '</div>' : '') +
    '</div>';

  var html = '<div class="sheet-title">Montar / Trocar Treino</div>' +
    synSummary +
    '<div class="fluid-grid-2">' +
    '<div class="fluid-field"><label>Nome do ' + escHtml(day.short) + '</label><input class="fluid-input" id="editDayTitle" type="text" value="' + escHtml(day.title) + '" /></div>' +
    '<div class="fluid-field"><label>Foco / Subtítulo</label><input class="fluid-input" id="editDaySub" type="text" value="' + escHtml(day.subtitle) + '" /></div>' +
    '</div>' +
    '<div class="sheet-actions-row" style="margin-top:0;margin-bottom:10px;">' +
    '<button class="secondary-btn" onclick="openExerciseLibrarySheet(0, true)">+ Add Exercício</button>' +
    '<button class="primary-btn" style="margin-top:0;height:44px;" onclick="saveDayHeader()">Salvar Dia</button>' +
    '</div>' +
    '<div class="sheet-actions-row" style="margin-top:0;margin-bottom:14px;">' +
    '<button class="secondary-btn" style="height:36px;font-size:12px;" onclick="addWorkoutDay()">+ Novo Dia (' + state.days.length + '/7)</button>' +
    (state.days.length > 1 ? '<button class="secondary-btn" style="height:36px;font-size:12px;color:var(--danger);" onclick="removeCurrentWorkoutDay()">Remover ' + escHtml(day.short) + '</button>' : '<button class="secondary-btn" style="height:36px;font-size:12px;opacity:0.4;" disabled>Mín. 1 dia</button>') +
    '</div>' +
    '<div style="margin-bottom:16px;">' + exManageHtml + '</div>' +
    '<div class="sheet-sub" style="margin-top:6px;">Ou aplique uma divisão pronta de 5 dias:</div>';

  WORKOUT_SPLITS.forEach(function (sp) {
    var isCur = sp.id === curSplit;
    html += '<button class="split-card" onclick="applyWorkoutSplit(\'' + sp.id + '\')">' +
      '<div class="split-title"><span>' + escHtml(sp.name) + '</span>' +
      '<span style="font-size:11px;color:' + (isCur ? 'var(--accent)' : 'var(--muted)') + ';">' + (isCur ? 'Ativo' : 'Aplicar') + '</span></div>' +
      '<div class="split-desc">' + escHtml(sp.desc) + '</div>' +
      '</button>';
  });
  openSheet(html);
}

function addWorkoutDay() {
  if (state.days.length >= 7) { toast('Máximo de 7 dias de treino'); return; }
  var n = state.days.length + 1;
  var newDay = {
    id: n - 1,
    short: 'Dia ' + n,
    title: 'Treino ' + n,
    subtitle: 'Personalizado',
    treadmillTip: '15 min de cardio moderado.',
    exercises: [
      { id: 'c_' + Date.now() + '_1', name: 'Supino reto', minReps: 8, maxReps: 10, restOptions: [90], restSec: 90, step: 2, weight: 20, sets: [{ reps: 8, done: false, weight: 20 }, { reps: 8, done: false, weight: 20 }, { reps: 8, done: false, weight: 20 }] }
    ]
  };
  state.days.push(newDay);
  var enabled = getEnabledDayThemes();
  if (!Array.isArray(state.dayThemes)) state.dayThemes = [];
  while (state.dayThemes.length < n) state.dayThemes.push(enabled[state.dayThemes.length % enabled.length] || 'black-clover');
  state.activeDay = state.days.length - 1;
  saveState();
  applyActiveBackground(true);
  renderWorkout();
  openWorkoutSplitSheet();
  toast('Dia ' + n + ' adicionado!');
}

function removeCurrentWorkoutDay() {
  if (state.days.length <= 1) { toast('Mantenha pelo menos 1 dia'); return; }
  var gone = state.activeDay;
  state.days.splice(gone, 1);
  state.weekDaysDone = (state.weekDaysDone || [])
    .filter(function (d) { return d !== gone; })
    .map(function (d) { return d > gone ? d - 1 : d; });
  // Remove o tema junto com o dia, para os demais dias manterem os seus
  if (Array.isArray(state.dayThemes) && state.dayThemes.length > 1) state.dayThemes.splice(state.activeDay, 1);
  state.days.forEach(function (d, i) { d.id = i; d.short = 'Dia ' + (i + 1); });
  if (state.activeDay >= state.days.length) state.activeDay = state.days.length - 1;
  saveState();
  applyActiveBackground(true);
  renderWorkout();
  openWorkoutSplitSheet();
  toast('Dia removido');
}

function detectExerciseGroup(ex) {
  var low = String((ex && ex.name) || '').toLowerCase();
  if (/(supino|crucifixo|peck|crossover|paralelas|flex[aã]o)/.test(low)) return 'Peito';
  if (/(puxada|remada|barra fixa|pulldown|serrote|pullover|encolhimento)/.test(low)) return 'Costas';
  if (/(desenvolvimento|eleva[çc][aã]o lateral|eleva[çc][aã]o frontal|face pull|crucifixo inverso|arnold)/.test(low)) return 'Ombro';
  if (/(rosca|tr[ií]ceps|b[ií]ceps|martelo|scott|frances|testa|corda|mergulho)/.test(low)) return 'Braços';
  if (/(agach|leg press|flexora|extensora|stiff|romeno|terra|b[uú]lgaro|p[eé]lvica|abdutora|adutora|panturrilha|passada|afundo)/.test(low)) return 'Pernas';
  if (/(abdom|prancha|infra|obl[ií]quo|core|roda)/.test(low)) return 'Core';
  return 'Peito';
}

function getExerciseBiomech(ex) {
  if (ex && ex.primary) {
    return {
      pattern: (ex.force || '') + '_' + (ex.mechanic || '') + '_' + String(ex.primary).toLowerCase(),
      group: detectExerciseGroup(ex),
      primary: ex.primary,
      synergists: Array.isArray(ex.synergists) ? ex.synergists : []
    };
  }
  var low = String((ex && ex.name) || '').toLowerCase();
  if (/supino inclin/.test(low)) return { pattern: 'push_incline', group: 'Peito', primary: 'Peito Superior', synergists: ['Deltoide Ant.', 'Tríceps'] };
  if (/supino|paralelas|flex[aã]o/.test(low)) return { pattern: 'push_flat', group: 'Peito', primary: 'Peito Médio', synergists: ['Tríceps', 'Deltoide Ant.'] };
  if (/crucifixo inverso|face pull/.test(low)) return { pattern: 'rear_delt', group: 'Ombro', primary: 'Deltoide Posterior', synergists: ['Trapézio', 'Romboides'] };
  if (/crucifixo|peck|crossover/.test(low)) return { pattern: 'fly', group: 'Peito', primary: 'Peito (Adução)', synergists: ['Deltoide Ant.'] };
  if (/desenvolvimento|arnold/.test(low)) return { pattern: 'ohp', group: 'Ombro', primary: 'Deltoide Ant./Lat.', synergists: ['Tríceps', 'Trapézio'] };
  if (/eleva[çc][aã]o lateral/.test(low)) return { pattern: 'side_delt', group: 'Ombro', primary: 'Deltoide Lateral', synergists: ['Trapézio Sup.'] };
  if (/puxada|barra fixa|pulldown/.test(low)) return { pattern: 'pull_vert', group: 'Costas', primary: 'Grande Dorsal', synergists: ['Bíceps', 'Romboides'] };
  if (/remada|serrote/.test(low)) return { pattern: 'pull_horiz', group: 'Costas', primary: 'Costas Média/Dorsal', synergists: ['Bíceps', 'Deltoide Post.'] };
  if (/tr[ií]ceps|testa|franc[eê]s|corda/.test(low)) return { pattern: 'triceps', group: 'Braços', primary: 'Tríceps', synergists: [] };
  if (/rosca|martelo|scott|b[ií]ceps/.test(low)) return { pattern: 'biceps', group: 'Braços', primary: 'Bíceps', synergists: ['Antebraço'] };
  if (/agach|leg press|b[uú]lgaro|afundo|passada/.test(low)) return { pattern: 'quad_compound', group: 'Pernas', primary: 'Quadríceps', synergists: ['Glúteos', 'Core'] };
  if (/extensora/.test(low)) return { pattern: 'quad_iso', group: 'Pernas', primary: 'Quadríceps (Iso)', synergists: [] };
  if (/stiff|romeno|terra/.test(low)) return { pattern: 'ham_hinge', group: 'Pernas', primary: 'Posterior de Coxa', synergists: ['Glúteos', 'Lombar'] };
  if (/flexora/.test(low)) return { pattern: 'ham_curl', group: 'Pernas', primary: 'Posterior (Iso)', synergists: ['Panturrilha'] };
  if (/p[eé]lvica|abdutora|gl[uú]teo/.test(low)) return { pattern: 'glute', group: 'Pernas', primary: 'Glúteos', synergists: ['Posterior'] };
  if (/panturrilha/.test(low)) return { pattern: 'calf', group: 'Pernas', primary: 'Panturrilha', synergists: [] };
  if (/abdom|prancha|core|infra/.test(low)) return { pattern: 'core', group: 'Core', primary: 'Abdômen / Core', synergists: [] };
  return { pattern: 'general', group: detectExerciseGroup(ex), primary: detectExerciseGroup(ex), synergists: [] };
}

function openSwapExerciseSheet(exIdx) {
  var day = state.days[state.activeDay];
  var ex = day.exercises[exIdx];
  if (!ex) return;
  var curLow = String(ex.name || '').toLowerCase();
  var curBio = getExerciseBiomech(ex);
  var exact = [], sameGrp = [];
  Object.keys(EXERCISE_LIBRARY).forEach(function (grp) {
    (EXERCISE_LIBRARY[grp] || []).forEach(function (item, i) {
      if (item.name.toLowerCase() === curLow) return;
      var b = getExerciseBiomech(item);
      if (b.pattern === curBio.pattern) exact.push({ grp: grp, idx: i, item: item, bio: b, exact: true });
      else if (grp === curBio.group) sameGrp.push({ grp: grp, idx: i, item: item, bio: b, exact: false });
    });
  });
  var list = exact.concat(sameGrp).slice(0, 6);
  var cards = list.map(function (m) {
    var badge = m.exact ? '<span style="font-size:9px;font-weight:800;color:var(--ok);">MESMO PADRÃO</span>' : '<span style="font-size:9px;color:var(--muted);">' + escHtml(m.bio.primary) + '</span>';
    return '<div class="lib-item" style="padding:10px 4px;display:flex;align-items:center;justify-content:space-between;gap:8px;">' +
      '<div style="min-width:0;flex:1;"><div class="lib-item-name">' + escHtml(m.item.name) + '</div><div style="font-size:11px;color:var(--muted);">' + badge + ' · ' + m.item.minReps + '–' + m.item.maxReps + ' reps</div></div>' +
      '<div style="display:flex;gap:5px;flex-shrink:0;">' +
      '<button class="cap-btn" style="font-size:10px;padding:0 9px;" onclick="applySwapExercise(' + exIdx + ',\'' + m.grp + '\',' + m.idx + ',true)">Só hoje</button>' +
      '<button class="cap-btn" style="font-size:10px;padding:0 9px;border-color:var(--accent);color:var(--accent);" onclick="applySwapExercise(' + exIdx + ',\'' + m.grp + '\',' + m.idx + ',false)">Fixo</button>' +
      '</div></div>';
  }).join('');
  openSheet(
    '<div class="sheet-title">Substituir · ' + escHtml(curBio.primary) + '</div>' +
    '<div class="sheet-sub" style="margin-top:0;margin-bottom:10px;">Equivalentes biomecânicos para <b style="color:#ffffff;">' + escHtml(ex.name) + '</b>:</div>' +
    '<div style="max-height:42vh;overflow-y:auto;margin-bottom:12px;">' + cards + '</div>' +
    '<div class="sheet-actions-row" style="margin-top:0;">' +
    '<button class="secondary-btn" onclick="openExerciseLibrarySheet(' + exIdx + ', false)">Ver Biblioteca Toda</button>' +
    '<button class="secondary-btn" onclick="closeSheet()">Cancelar</button>' +
    '</div>'
  );
}

function applySwapExercise(exIdx, grp, libIdx, onlyToday) {
  var item = (EXERCISE_LIBRARY[grp] || [])[libIdx];
  if (!item) return;
  var ex = state.days[state.activeDay].exercises[exIdx];
  if (!ex) return;
  if (onlyToday && !ex._origSnapshot) {
    ex._origSnapshot = clone(ex);
  }
  if (!onlyToday) resetExerciseIdentity(ex);
  clearExerciseRecords(ex);
  setExerciseMeta(ex, item);
  ex.name = item.name;
  ex.anim = item.anim || ex.anim;
  ex.equip = (item.equips && item.equips[0]) || '';
  ex.minReps = item.minReps || ex.minReps;
  ex.maxReps = item.maxReps || ex.maxReps;
  ex.restSec = item.restSec || ex.restSec;
  ex.restOptions = (item.restOptions && item.restOptions.length) ? item.restOptions.slice() : (ex.restSec >= 90 ? [90, 120] : [60]);
  saveState();
  renderWorkout();
  closeSheet();
  toast((onlyToday ? 'Só hoje: ' : 'Fixado: ') + item.name);
}

function saveDayHeader() {
  var day = state.days[state.activeDay];
  var tInp = document.getElementById('editDayTitle');
  var sInp = document.getElementById('editDaySub');
  if (tInp && tInp.value.trim()) day.title = tInp.value.trim();
  if (sInp) day.subtitle = sInp.value.trim();
  state.splitId = 'custom';
  saveState(); renderWorkout(); closeSheet(); toast('Dia atualizado');
}

function moveExercise(idx, delta) {
  var list = state.days[state.activeDay].exercises;
  var target = idx + delta;
  if (target < 0 || target >= list.length) return;
  var tmp = list[idx]; list[idx] = list[target]; list[target] = tmp;
  state.splitId = 'custom';
  saveState(); renderWorkout(); openWorkoutSplitSheet();
}

function removeExercise(idx) {
  var list = state.days[state.activeDay].exercises;
  if (list.length <= 1) { toast('Mantenha pelo menos 1 exercício'); return; }
  list.splice(idx, 1);
  if (expandedEx >= list.length) expandedEx = list.length - 1;
  state.splitId = 'custom';
  saveState(); renderWorkout(); openWorkoutSplitSheet();
  toast('Exercício removido');
}

function applyWorkoutSplit(splitId) {
  var sp = WORKOUT_SPLITS.find(function (s) { return s.id === splitId; });
  if (!sp) return;
  state.days = sp.build();
  ensureSetWeights(state.days);
  state.splitId = sp.id;
  state.activeDay = 0;
  expandedEx = 0;
  saveState(); applyActiveBackground(true); renderWorkout(); renderTreadmill(); closeSheet();
  toast('Treino alterado: ' + sp.name);
}

var GUIDE_BY_ANIM = {
  press: { muscles: ['Peitoral', 'Deltoide Anterior', 'Tríceps'], steps: ['Ajuste o banco/máquina com pés firmes no chão e escápulas retraídas.', 'Desça a carga controlando por 2–3s mantendo os cotovelos a ~45° do tronco.', 'Empurre com firmeza até quase estender totalmente sem perder a estabilidade dos ombros.'], tip: 'Inspire na descida e expire na subida. Evite quicar o peso no fundo.' },
  ohp: { muscles: ['Deltoide Anterior', 'Deltoide Lateral', 'Tríceps'], steps: ['Mantenha o tronco firme, glúteos e abdômen contraídos durante toda a série.', 'Empurre a carga verticalmente acima da cabeça sem hiperestender a lombar.', 'Desça controlando até a linha das orelhas mantendo os punhos alinhados aos cotovelos.'], tip: 'Evite jogar a lombar para trás quando a carga ficar pesada.' },
  lat: { muscles: ['Deltoide Lateral', 'Deltoide Anterior'], steps: ['Mantenha leve flexão nos cotovelos e tronco estável (sem balançar).', 'Eleve a carga até a linha dos ombros focando em afastar os cotovelos e segure 1s.', 'Desça devagar controlando toda a fase excêntrica.'], tip: 'Não encolha o trapézio; prefira carga controlada com técnica limpa.' },
  pull: { muscles: ['Grande Dorsal', 'Bíceps', 'Romboides'], steps: ['Abra o peito, trave o core e inicie o movimento deprimindo as escápulas.', 'Puxe conduzindo pelos cotovelos até contrair bem o músculo alvo.', 'Retorne devagar alongando completamente no topo sem soltar o peso.'], tip: 'Evite balançar o tronco para trás para roubar na puxada.' },
  row: { muscles: ['Costas Média', 'Grande Dorsal', 'Deltoide Posterior'], steps: ['Mantenha a coluna neutra e o peito aberto durante todo o movimento.', 'Puxe em direção ao tronco aproximando as escápulas e segure 1s na contração.', 'Estenda os braços controlando na volta sem arredondar a lombar.'], tip: 'Evite usar impulso da lombar; foque em puxar com os cotovelos.' },
  curl: { muscles: ['Bíceps Braquial', 'Braquial', 'Antebraço'], steps: ['Trave os cotovelos ao lado do tronco e mantenha a postura ereta.', 'Suba a carga contraindo o bíceps no topo sem jogar os ombros para frente.', 'Desça lentamente (2–3s) até quase estender os braços por completo.'], tip: 'Se precisar balançar o tronco para subir, reduza um pouco a carga.' },
  squat: { muscles: ['Quadríceps', 'Glúteos', 'Core'], steps: ['Pés firmes no chão ou plataforma, joelhos acompanhando a linha das pontas dos pés.', 'Desça controlando com coluna neutra até boa profundidade sem tirar o calcanhar.', 'Empurre com o pé inteiro mantendo o core travado na subida.'], tip: 'Evite travar os joelhos com impacto no topo ou deixar os joelhos caírem para dentro.' },
  hinge: { muscles: ['Posterior de Coxa', 'Glúteos', 'Lombar'], steps: ['Joelhos levemente destravados, peito aberto e carga rente às coxas.', 'Empurre o quadril para trás descendo com a coluna totalmente reta até alongar o posterior.', 'Suba contraindo glúteos e posterior de coxa sem hiperestender a lombar.'], tip: 'O movimento nasce no quadril (dobradiça), nunca arredondando as costas.' },
  legext: { muscles: ['Quadríceps / Posterior de Coxa'], steps: ['Alinhe o eixo do joelho com o eixo da máquina e firme o quadril no banco.', 'Execute a amplitude completa segurando 1s no pico da contração.', 'Controle a volta lentamente sem bater as placas no final.'], tip: 'Evite dar trancos ou tirar o quadril do assento.' },
  calf: { muscles: ['Panturrilha (Gastrocnêmio / Sóleo)'], steps: ['Desça o calcanhar ao máximo para alongar completamente a panturrilha.', 'Suba até a ponta máxima dos pés e segure 1s contraindo forte.', 'Desça devagar (2–3s) sem quicar no fundo do movimento.'], tip: 'Pausa no alongamento e controle na descida fazem toda a diferença.' },
  hip: { muscles: ['Glúteo Máximo', 'Glúteo Médio', 'Posterior'], steps: ['Posicione o quadril firme e mantenha o queixo levemente recolhido (costelas fechadas).', 'Empurre contraindo forte os glúteos no topo por 1s.', 'Desça controlando sem perder a tensão muscular.'], tip: 'Evite arquear a lombar no pico; o foco é extensão do quadril.' },
  core: { muscles: ['Reto Abdominal', 'Oblíquos', 'Core'], steps: ['Ative o abdômen aproximando as costelas do quadril e mantendo a lombar protegida.', 'Execute o movimento de forma controlada sem usar embalo.', 'Mantenha respiração ritmada durante toda a série.'], tip: 'Qualidade de contração vale muito mais do que velocidade.' }
};

var FREE_EX_DB_BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';
var EXERCISE_MEDIA_SLUGS = {
  'supino inclinado': { default: 'Incline_Dumbbell_Press', 'Barra': 'Barbell_Incline_Bench_Press_-_Medium_Grip', 'Máquina': 'Leverage_Incline_Chest_Press', 'Smith': 'Smith_Machine_Incline_Bench_Press' },
  'supino reto': { default: 'Barbell_Bench_Press_-_Medium_Grip', 'Halter': 'Dumbbell_Bench_Press', 'Máquina': 'Leverage_Chest_Press', 'Smith': 'Smith_Machine_Bench_Press' },
  'desenvolvimento': { default: 'Dumbbell_Shoulder_Press', 'Barra': 'Standing_Military_Press', 'Máquina': 'Leverage_Shoulder_Press', 'Smith': 'Smith_Machine_Overhead_Shoulder_Press' },
  'elevação lateral': { default: 'Side_Lateral_Raise', 'Polia': 'Cable_Seated_Lateral_Raise' },
  'tríceps corda': { default: 'Triceps_Pushdown_-_Rope_Attachment' },
  'tríceps testa': { default: 'Lying_Triceps_Press', 'Halter': 'Lying_Dumbbell_Tricep_Extension' },
  'tríceps francês': { default: 'Standing_Dumbbell_Triceps_Extension', 'Polia': 'Cable_Rope_Overhead_Triceps_Extension' },
  'puxada alta': { default: 'Wide-Grip_Lat_Pulldown' },
  'puxada': { default: 'Wide-Grip_Lat_Pulldown' },
  'remada baixa': { default: 'Seated_Cable_Rows' },
  'remada curvada': { default: 'Bent_Over_Barbell_Row', 'Halter': 'One-Arm_Dumbbell_Row' },
  'remada unilateral': { default: 'One-Arm_Dumbbell_Row' },
  'crucifixo inverso': { default: 'Seated_Bent-Over_Rear_Delt_Raise', 'Polia': 'Face_Pull', 'Máquina': 'Reverse_Machine_Flyes' },
  'face pull': { default: 'Face_Pull' },
  'rosca direta': { default: 'Barbell_Curl', 'Halter': 'Dumbbell_Bicep_Curl', 'Polia': 'Cable_Hammer_Curls_-_Rope_Attachment' },
  'rosca martelo': { default: 'Hammer_Curls' },
  'rosca alternada': { default: 'Dumbbell_Alternate_Bicep_Curl' },
  'rosca scott': { default: 'Preacher_Curl', 'Máquina': 'Machine_Preacher_Curls' },
  'agachamento': { default: 'Barbell_Full_Squat', 'Smith': 'Smith_Machine_Squat', 'Máquina': 'Leg_Press' },
  'leg press': { default: 'Leg_Press' },
  'flexora': { default: 'Lying_Leg_Curls', 'Máquina': 'Seated_Leg_Curl' },
  'extensora': { default: 'Leg_Extensions' },
  'panturrilha': { default: 'Standing_Calf_Raises', 'Máquina': 'Seated_Calf_Raise' },
  'stiff': { default: 'Stiff-Legged_Barbell_Deadlift', 'Halter': 'Stiff-Legged_Dumbbell_Deadlift' },
  'terra romeno': { default: 'Romanian_Deadlift', 'Halter': 'Romanian_Deadlift_With_Dumbbells' },
  'levantamento terra': { default: 'Barbell_Deadlift' },
  'búlgaro': { default: 'Single_Leg_Squat' },
  'elevação pélvica': { default: 'Barbell_Hip_Thrust' },
  'abdutora': { default: 'Thigh_Abductor' },
  'adutora': { default: 'Thigh_Adductor' },
  'crucifixo': { default: 'Dumbbell_Flyes', 'Polia': 'Cable_Crossover', 'Máquina': 'Butterfly' },
  'peck deck': { default: 'Butterfly' },
  'crossover': { default: 'Cable_Crossover' },
  'barra fixa': { default: 'Pullups' },
  'paralelas': { default: 'Dips_-_Chest_Version' },
  'encolhimento': { default: 'Barbell_Shrug', 'Halter': 'Dumbbell_Shrug' },
  'abdominal': { default: 'Crunches' },
  'prancha': { default: 'Plank' }
};

var guideLoopTimer = null;

function resolveExerciseRealSlug(exName, equip, explicitSlug) {
  if (explicitSlug) return explicitSlug;
  var low = String(exName || '').toLowerCase();
  var keys = Object.keys(EXERCISE_MEDIA_SLUGS);
  for (var i = 0; i < keys.length; i++) {
    if (low.indexOf(keys[i]) !== -1) {
      var entry = EXERCISE_MEDIA_SLUGS[keys[i]];
      return (equip && entry[equip]) ? entry[equip] : entry.default;
    }
  }
  return null;
}

function setGuideVisualMode(mode) {
  var realBox = document.getElementById('guideRealBox');
  var svgBox = document.getElementById('guideSvgBox');
  var btnReal = document.getElementById('guideBtnReal');
  var btnSvg = document.getElementById('guideBtnSvg');
  if (!realBox || !svgBox) return;
  var showReal = (mode === 'real');
  realBox.style.display = showReal ? 'flex' : 'none';
  svgBox.style.display = showReal ? 'none' : 'flex';
  if (btnReal) btnReal.classList.toggle('active', showReal);
  if (btnSvg) btnSvg.classList.toggle('active', !showReal);
}

function openExerciseGuide(exIdx) {
  clearInterval(guideLoopTimer);
  var ex = state.days[state.activeDay].exercises[exIdx];
  var origEx = null;
  INITIAL_DAYS.forEach(function (d) { d.exercises.forEach(function (e) { if (e.id === ex.id) origEx = e; }); });
  // O guia do exercício padrão só vale se ele não foi trocado por outro
  var g = (origEx && origEx.name === ex.name) ? EXERCISE_GUIDES[ex.id] : null;
  if (!g) {
    var lowName = String(ex.name || '').toLowerCase();
    var matchedKey = Object.keys(EXERCISE_GUIDES).find(function (k) {
      var refDayEx = null;
      INITIAL_DAYS.forEach(function (d) { d.exercises.forEach(function (e) { if (e.id === k) refDayEx = e; }); });
      return refDayEx && lowName.indexOf(refDayEx.name.toLowerCase().split(' / ')[0]) !== -1;
    });
    g = matchedKey ? EXERCISE_GUIDES[matchedKey] : (GUIDE_BY_ANIM[ex.anim || 'press'] || GUIDE_BY_ANIM.press);
  }
  var slug = resolveExerciseRealSlug(ex.name, ex.equip, ex.slug);
  var canShowReal = !!(slug && navigator.onLine !== false);
  var img0 = slug ? (FREE_EX_DB_BASE + slug + '/0.jpg') : '';
  var img1 = slug ? (FREE_EX_DB_BASE + slug + '/1.jpg') : '';
  var ytQuery = encodeURIComponent('execução correta ' + ex.name + (ex.equip ? (' ' + ex.equip) : ''));
  var ytUrl = 'https://www.youtube.com/results?search_query=' + ytQuery;

  var modeBar = slug
    ? '<div class="run-mode-row" style="padding:0 0 10px;border-top:none;">' +
      '<button class="mini-chip' + (canShowReal ? ' active' : '') + '" id="guideBtnReal" onclick="setGuideVisualMode(\'real\')">Execução Real</button>' +
      '<button class="mini-chip' + (!canShowReal ? ' active' : '') + '" id="guideBtnSvg" onclick="setGuideVisualMode(\'svg\')">Esquema SVG</button>' +
      '</div>'
    : '';

  var realHtml = slug
    ? '<div class="guide-stage" id="guideRealBox" style="display:' + (canShowReal ? 'flex' : 'none') + ';padding:0;overflow:hidden;">' +
      '<img id="guideRealImg" src="' + img0 + '" alt="' + escHtml(ex.name) + '" style="width:100%;height:100%;object-fit:cover;display:block;" onerror="setGuideVisualMode(\'svg\')" />' +
      '<span class="guide-phase" id="guideFrameLbl">Posição 1 / 2</span></div>'
    : '';

  var svgHtml = '<div class="guide-stage" id="guideSvgBox" style="display:' + (canShowReal ? 'none' : 'flex') + ';">' +
    buildGuideSvg(g.anim || ex.anim || 'press', ex.equip) +
    '<span class="guide-phase">Cadência 3-1-1</span></div>';

  var equipTag = ex.equip ? '<span class="guide-tag" style="background:rgba(255,255,255,0.12);border-color:rgba(255,255,255,0.3);">' + escHtml(ex.equip) + '</span>' : '';
  var tagsHtml = '<div class="guide-tags">' + equipTag + g.muscles.map(function (m) { return '<span class="guide-tag">' + escHtml(m) + '</span>'; }).join('') + '</div>';
  var stepsHtml = '<ul class="guide-list">' + g.steps.map(function (st) { return '<li>' + escHtml(st) + '</li>'; }).join('') + '</ul>';
  var equipTip = (ex.equip && EQUIP_GUIDE_TIPS[ex.equip]) ? ('<br/><strong style="color:#ffffff;">' + escHtml(ex.equip) + ':</strong> ' + escHtml(EQUIP_GUIDE_TIPS[ex.equip])) : '';
  var ytBtn = '<a href="' + ytUrl + '" target="_blank" rel="noopener" class="secondary-btn" style="display:flex;align-items:center;justify-content:center;text-decoration:none;">Ver vídeo no YouTube</a>';

  openSheet(
    '<div class="sheet-title">' + escHtml(ex.name) + '</div>' +
    modeBar +
    realHtml +
    svgHtml +
    tagsHtml +
    stepsHtml +
    '<div class="guide-note">' + escHtml(g.tip) + equipTip + '</div>' +
    '<div class="sheet-actions-row" style="margin-top:0;">' +
    ytBtn +
    '<button class="primary-btn" style="margin-top:0;height:44px;" onclick="closeSheet()">Entendi</button>' +
    '</div>'
  );

  if (slug) {
    var frameIdx = 0;
    var pre = new Image();
    pre.src = img1;
    guideLoopTimer = setInterval(function () {
      var imgEl = document.getElementById('guideRealImg');
      var lblEl = document.getElementById('guideFrameLbl');
      if (!imgEl) { clearInterval(guideLoopTimer); return; }
      frameIdx = frameIdx === 0 ? 1 : 0;
      imgEl.src = frameIdx === 0 ? img0 : img1;
      if (lblEl) lblEl.textContent = frameIdx === 0 ? 'Posição 1 / 2' : 'Posição 2 / 2';
    }, 1150);
  }
}

var plateBarKg = 20;

function openPlateCalcSheet(exIdx) {
  var ex = state.days[state.activeDay].exercises[exIdx];
  var totalKg = ex.weight || 0;
  var perSide = Math.max(0, (totalKg - plateBarKg) / 2);
  var stdPlates = [20, 15, 10, 5, 2.5, 1.25];
  var rem = perSide;
  var chosen = [];
  stdPlates.forEach(function (p) {
    while (rem + 0.001 >= p) {
      chosen.push(p);
      rem = Number((rem - p).toFixed(2));
    }
  });

  var discsHtml = '<div class="plate-bar"></div>';
  chosen.forEach(function (p) {
    var h = Math.max(24, Math.min(72, Math.round(22 + p * 2.4)));
    discsHtml += '<div class="plate-disc" style="height:' + h + 'px" title="' + p + ' kg"></div>';
  });

  var counts = {};
  chosen.forEach(function (p) { counts[p] = (counts[p] || 0) + 1; });
  var summaryTxt = chosen.length
    ? Object.keys(counts).map(function (k) { return counts[k] + '×' + k + 'kg'; }).join(' + ')
    : (totalKg <= plateBarKg ? 'Apenas a barra (' + plateBarKg + ' kg)' : 'Sem anilhas padrão exatas');

  var barChips = [20, 15, 10, 0].map(function (b) {
    return '<button class="mini-chip' + (plateBarKg === b ? ' active' : '') + '" onclick="setPlateBar(' + b + ',' + exIdx + ')">' + (b === 0 ? 'Sem barra' : ('Barra ' + b + 'kg')) + '</button>';
  }).join('');

  openSheet(
    '<div class="sheet-title">Anilhas · ' + totalKg + ' kg</div>' +
    '<div class="sheet-sub">Por lado: <b style="color:#ffffff;">' + perSide.toFixed(1) + ' kg</b> — ' + escHtml(summaryTxt) + (rem > 0.1 ? (' (sobra ' + rem + ' kg)') : '') + '</div>' +
    '<div class="plate-visual">' + discsHtml + '</div>' +
    '<div class="run-mode-row" style="padding:0 0 14px;border-top:none;">' + barChips + '</div>' +
    '<button class="primary-btn" style="margin-top:0;" onclick="closeSheet()">Fechar</button>'
  );
}

function setPlateBar(kg, exIdx) {
  plateBarKg = kg;
  openPlateCalcSheet(exIdx);
}

function openRenameSheet(exIdx) {
  var ex = state.days[state.activeDay].exercises[exIdx];
  openSheet(
    '<div class="sheet-title">Editar Exercício</div>' +
    '<button class="secondary-btn" style="margin-bottom:14px;" onclick="openExerciseLibrarySheet(' + exIdx + ')">Trocar pela Biblioteca</button>' +
    '<div class="fluid-field"><label>Nome do exercício</label><input class="fluid-input" id="editExName" type="text" value="' + escHtml(ex.name) + '" /></div>' +
    '<div class="fluid-field"><label>Nota / Regulagem (opcional)</label><input class="fluid-input" id="editExNote" type="text" placeholder="Ex.: Banco furo 4 · polia 7" value="' + escHtml(ex.note || '') + '" /></div>' +
    '<div class="fluid-grid-2">' +
    '<div class="fluid-field"><label>Reps mín.</label><input class="fluid-input num" id="editExMin" type="number" min="1" max="50" value="' + ex.minReps + '" /></div>' +
    '<div class="fluid-field"><label>Reps máx.</label><input class="fluid-input num" id="editExMax" type="number" min="1" max="50" value="' + ex.maxReps + '" /></div>' +
    '</div>' +
    '<div class="fluid-grid-2">' +
    '<div class="fluid-field"><label>Séries (1–6)</label><input class="fluid-input num" id="editExSets" type="number" min="1" max="6" value="' + ex.sets.length + '" /></div>' +
    '<div class="fluid-field"><label>Incremento (kg)</label><input class="fluid-input num" id="editExStep" type="number" step="0.5" min="0.5" value="' + ex.step + '" /></div>' +
    '</div>' +
    '<div class="fluid-field"><label>Descanso (seg)</label><input class="fluid-input num" id="editExRest" type="number" step="15" min="30" max="300" value="' + ex.restSec + '" /></div>' +
    '<button class="primary-btn" style="margin-top:4px;" onclick="confirmRename(' + exIdx + ')">Salvar alterações</button>'
  );
}

function confirmRename(exIdx) {
  var ex = state.days[state.activeDay].exercises[exIdx];
  var nameInp = document.getElementById('editExName');
  var noteInp = document.getElementById('editExNote');
  var minInp = document.getElementById('editExMin');
  var maxInp = document.getElementById('editExMax');
  var setsInp = document.getElementById('editExSets');
  var stepInp = document.getElementById('editExStep');
  var restInp = document.getElementById('editExRest');
  if (nameInp && nameInp.value.trim() && nameInp.value.trim() !== ex.name) {
    ex.name = nameInp.value.trim();
    setExerciseMeta(ex, {});
  }
  ex.note = noteInp ? noteInp.value.trim() : '';
  var minR = parseInt((minInp || {}).value, 10);
  var maxR = parseInt((maxInp || {}).value, 10);
  if (minR > 0) ex.minReps = minR;
  if (maxR >= ex.minReps) ex.maxReps = maxR;
  var numSets = parseInt((setsInp || {}).value, 10);
  if (numSets >= 1 && numSets <= 6) {
    while (ex.sets.length < numSets) ex.sets.push({ reps: ex.minReps, done: false, weight: ex.weight });
    if (ex.sets.length > numSets) ex.sets.length = numSets;
  }
  var stp = parseFloat((stepInp || {}).value);
  if (stp > 0) ex.step = Number(stp.toFixed(1));
  var rst = parseInt((restInp || {}).value, 10);
  if (rst >= 30 && rst <= 300) {
    ex.restSec = rst;
    if (ex.restOptions.indexOf(rst) === -1) ex.restOptions = [rst];
  }
  saveState(); renderWorkout(); toast('Exercício atualizado');
  closeSheet();
}

var VICTORY_QUOTES = {
  'black-clover': { text: 'Missão cumprida. Você superou o seu limite de hoje!', author: 'Yami Sukehiro' },
  'bleach': { text: 'A batalha de hoje está vencida. Guarde a espada com orgulho.', author: 'Ichigo Kurosaki' },
  'inazuma-eleven': { text: 'Apito final! Vitória garantida com suor até o último segundo!', author: 'Endou Mamoru' },
  'haikyuu': { text: 'Ponto final! O treino de hoje já é vitória sua.', author: 'Shoyo Hinata' },
  'hunter-x-hunter': { text: 'Treino concluído. Seu Nen está mais forte do que ontem.', author: 'Biscuit Krueger' }
};
