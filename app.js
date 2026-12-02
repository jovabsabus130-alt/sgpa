/**
 * SGPA & CGPA Calculator
 * 100% Full-Width Responsive Computation Engine
 * Features:
 *  - Semester 1 & 2 Grade Dropdowns + Semester 3 CA/Partner Project Engine
 *  - Multi-Curriculum & Custom Subjects (Semesters 1–8)
 *  - Target SGPA Goal Reverse Calculator
 *  - Official Academic Transcript & PDF Export
 */

const GRADE_SCALE = [
  { grade: 'O',   points: 10, min: 91, max: 100 },
  { grade: 'A+',  points: 9,  min: 81, max: 90 },
  { grade: 'A',   points: 8,  min: 71, max: 80 },
  { grade: 'B+',  points: 7,  min: 61, max: 70 },
  { grade: 'B',   points: 6,  min: 51, max: 60 },
  { grade: 'C',   points: 5,  min: 41, max: 50 },
  { grade: 'D',   points: 4,  min: 31, max: 40 },
  { grade: 'E/F', points: 0,  min: 0,  max: 30 },
];

const GRADE_POINTS_MAP = {
  'O': 10,
  'A+': 9,
  'A': 8,
  'B+': 7,
  'B': 6,
  'C': 5,
  'D': 4,
  'E/F': 0
};

const DEFAULT_SEMESTER_DATA = {
  sem1: {
    name: 'Semester 1',
    totalCredits: 26,
    subjects: [
      { id: 'sem1_sub1', name: 'Breadth of Computer Science 1', credits: 4, evalType: 'dropdown' },
      { id: 'sem1_sub2', name: 'Front-End Web Development', credits: 4, evalType: 'dropdown' },
      { id: 'sem1_sub3', name: 'Problem Solving Using Programming', credits: 4, evalType: 'dropdown' },
      { id: 'sem1_sub4', name: 'Critical Thinking 101', credits: 4, evalType: 'dropdown' },
      { id: 'sem1_sub5', name: 'Design for Developers', credits: 3, evalType: 'dropdown' },
      { id: 'sem1_sub6', name: 'Discrete Mathematics and Probability', credits: 4, evalType: 'dropdown' },
      { id: 'sem1_sub7', name: 'Professional Skills for the Workplace', credits: 3, evalType: 'dropdown' },
    ]
  },
  sem2: {
    name: 'Semester 2',
    totalCredits: 20,
    subjects: [
      { id: 'sem2_sub1', name: 'Breadth of Computer Science 2', credits: 4, evalType: 'dropdown' },
      { id: 'sem2_sub2', name: 'Back-End Web Development', credits: 5, evalType: 'dropdown' },
      { id: 'sem2_sub3', name: 'Databases', credits: 3, evalType: 'dropdown' },
      { id: 'sem2_sub4', name: 'Full Stack Development', credits: 4, evalType: 'dropdown' },
      { id: 'sem2_sub5', name: 'Learning How to Learn', credits: 4, evalType: 'dropdown' },
    ]
  },
  sem3: {
    name: 'Semester 3',
    totalCredits: 24,
    subjects: [
      { id: 'sem3_sub1', name: 'Object Oriented Programming', credits: 3, isSpecial: false, evalType: 'ca' },
      { id: 'sem3_sub2', name: 'Object Oriented Programming Laboratory', credits: 1, isSpecial: false, evalType: 'ca' },
      { id: 'sem3_sub3', name: 'Database Management Systems', credits: 5, isSpecial: false, evalType: 'ca' },
      { id: 'sem3_sub4', name: 'Economics, Politics and Rural Society Development', credits: 3, isSpecial: false, evalType: 'ca' },
      { id: 'sem3_sub5', name: 'Integrated Work with a Partner Company-I', credits: 8, isSpecial: true, evalType: 'special' },
      { id: 'sem3_sub6', name: 'Mathematical Thinking 101', credits: 4, isSpecial: false, evalType: 'ca' },
    ]
  }
};

function cloneCurriculum(data) {
  return JSON.parse(JSON.stringify(data));
}

let SEMESTER_DATA = cloneCurriculum(DEFAULT_SEMESTER_DATA);

const state = {
  activeTab: 'sem3',
  sem1: {},
  sem2: {},
  sem3: {},
  integratedCompact: false,
  editingCurriculumSem: 'sem3',
  studentProfile: {
    name: '',
    rollNo: '',
    program: ''
  }
};

const FILTER_QUERY = 'subject:Thanks for filling in this form: Simulated Work Daily Journal Form effective 13th March 2026';

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getSortedSemKeys() {
  return Object.keys(SEMESTER_DATA).sort((a, b) => {
    const numA = parseInt(a.replace('sem', ''), 10) || 0;
    const numB = parseInt(b.replace('sem', ''), 10) || 0;
    return numA - numB;
  });
}

function getSubjectEvalType(semKey, sub) {
  if (sub.isSpecial || sub.evalType === 'special') return 'special';
  if (sub.evalType === 'ca' || sub.evalType === 'dropdown') return sub.evalType;
  return semKey === 'sem3' ? 'ca' : 'dropdown';
}

function getSemesterTotalCredits(semKey) {
  const sem = SEMESTER_DATA[semKey];
  if (!sem || !Array.isArray(sem.subjects)) return 0;
  const sum = sem.subjects.reduce((acc, sub) => acc + (parseFloat(sub.credits) || 0), 0);
  sem.totalCredits = Math.round(sum * 100) / 100;
  return sem.totalCredits;
}

function findSubjectById(semKey, subId) {
  const sem = SEMESTER_DATA[semKey];
  if (!sem) return null;
  return sem.subjects.find(s => s.id === subId) || null;
}

function getAttendanceMarks(attPercent) {
  if (attPercent === null || attPercent === undefined || attPercent === '' || isNaN(parseFloat(attPercent))) return 0;
  const att = parseFloat(attPercent);
  if (att >= 90) return 5;
  if (att >= 85) return 4;
  if (att >= 80) return 3;
  if (att >= 75) return 2;
  return 0;
}

function scoreToGrade(score) {
  if (score === null || score === undefined || isNaN(score)) return null;
  const rounded = Math.round(score);
  for (const tier of GRADE_SCALE) {
    if (rounded >= tier.min && rounded <= tier.max) {
      return { grade: tier.grade, points: tier.points, score: rounded };
    }
  }
  if (rounded > 100) return { grade: 'O', points: 10, score: 100 };
  return { grade: 'E/F', points: 0, score: Math.max(0, rounded) };
}

/**
 * Standard CA-Based Subject Evaluation
 * Evaluates strictly for the marks given (unentered CAs default to 0; no future output projections)
 * Full formula: Round( (CA1+CA2+CA3)/40*19 + (CA4+CA5)/60*19 + Attendance, 0 )
 * Limits: CA1, CA2, CA3 are [0, 40]; CA4, CA5 are [0, 60]; Attendance is [0, 100]
 */
function calculateStandardSem3Score(ca1, ca2, ca3, ca4, ca5, attPercent) {
  const hasC1 = ca1 !== '' && ca1 !== null && !isNaN(parseFloat(ca1));
  const hasC2 = ca2 !== '' && ca2 !== null && !isNaN(parseFloat(ca2));
  const hasC3 = ca3 !== '' && ca3 !== null && !isNaN(parseFloat(ca3));
  const hasC4 = ca4 !== '' && ca4 !== null && !isNaN(parseFloat(ca4));
  const hasC5 = ca5 !== '' && ca5 !== null && !isNaN(parseFloat(ca5));
  const hasAtt = attPercent !== '' && attPercent !== null && !isNaN(parseFloat(attPercent));

  if (!hasC1 && !hasC2 && !hasC3 && !hasC4 && !hasC5 && !hasAtt) {
    return null;
  }

  const c1 = hasC1 ? Math.min(40, Math.max(0, parseFloat(ca1))) : 0;
  const c2 = hasC2 ? Math.min(40, Math.max(0, parseFloat(ca2))) : 0;
  const c3 = hasC3 ? Math.min(40, Math.max(0, parseFloat(ca3))) : 0;
  const c4 = hasC4 ? Math.min(60, Math.max(0, parseFloat(ca4))) : 0;
  const c5 = hasC5 ? Math.min(60, Math.max(0, parseFloat(ca5))) : 0;
  const attVal = hasAtt ? Math.min(100, Math.max(0, parseFloat(attPercent))) : 0;

  const attMarks = getAttendanceMarks(attVal);
  const part1 = (c1 / 40) * 19 + (c2 / 40) * 19 + (c3 / 40) * 19;
  const part2 = (c4 / 60) * 19 + (c5 / 60) * 19;
  const rawScore = part1 + part2 + attMarks;
  const totalScore = Math.min(100, Math.max(0, Math.round(rawScore)));

  return {
    score: totalScore,
    rawScore,
    isComplete: (hasC1 && hasC2 && hasC3 && hasC4 && hasC5 && hasAtt)
  };
}

/**
 * Integrated Work with a Partner Company-I Evaluation
 * Parameters:
 * - Attendance (25%): (Slots present / Slots counted) * 25
 * - Worklog submission (25%): (Days submitted on time / Days counted) * 25
 * - Viva (50%): ((Viva 1 + Viva 2 + Viva 3) / 3) * (50 / 25)  [each viva max 25]
 * Sum out of 100 is scaled down to 70 (* 0.7) for Kalvium WI score.
 * Remaining 30 marks come from University-Faculty Viva (max 30).
 * Missing fields default to 0; no future projections.
 */
function calculateSpecialSem3Score(slotsPresent, slotsCounted, daysPresent, daysCounted, viva1, viva2, viva3, uniViva) {
  const hasSlotsPres = slotsPresent !== '' && slotsPresent !== null && !isNaN(parseFloat(slotsPresent));
  const hasSlotsCount = slotsCounted !== '' && slotsCounted !== null && !isNaN(parseFloat(slotsCounted));
  const hasDaysPres = daysPresent !== '' && daysPresent !== null && !isNaN(parseFloat(daysPresent));
  const hasDaysCount = daysCounted !== '' && daysCounted !== null && !isNaN(parseFloat(daysCounted));
  const hasViva1 = viva1 !== '' && viva1 !== null && !isNaN(parseFloat(viva1));
  const hasViva2 = viva2 !== '' && viva2 !== null && !isNaN(parseFloat(viva2));
  const hasViva3 = viva3 !== '' && viva3 !== null && !isNaN(parseFloat(viva3));
  const hasUniViva = uniViva !== '' && uniViva !== null && !isNaN(parseFloat(uniViva));

  if (!hasSlotsPres && !hasSlotsCount && !hasDaysPres && !hasDaysCount && !hasViva1 && !hasViva2 && !hasViva3 && !hasUniViva) {
    return null;
  }

  let attendanceScore = 0;
  if (hasSlotsPres && hasSlotsCount) {
    const counted = Math.max(0, parseFloat(slotsCounted));
    if (counted > 0) {
      const present = Math.min(counted, Math.max(0, parseFloat(slotsPresent)));
      attendanceScore = (present / counted) * 25;
    }
  }

  let worklogScore = 0;
  if (hasDaysPres && hasDaysCount) {
    const counted = Math.max(0, parseFloat(daysCounted));
    if (counted > 0) {
      const present = Math.min(counted, Math.max(0, parseFloat(daysPresent)));
      worklogScore = (present / counted) * 25;
    }
  }

  const v1 = hasViva1 ? Math.min(25, Math.max(0, parseFloat(viva1))) : 0;
  const v2 = hasViva2 ? Math.min(25, Math.max(0, parseFloat(viva2))) : 0;
  const v3 = hasViva3 ? Math.min(25, Math.max(0, parseFloat(viva3))) : 0;
  const vivaScore = ((v1 + v2 + v3) / 3) * (50 / 25);

  const kalvium100 = attendanceScore + worklogScore + vivaScore;
  const kalvium70 = kalvium100 * 0.7;
  const uniVivaScore = hasUniViva ? Math.min(30, Math.max(0, parseFloat(uniViva))) : 0;
  const rawScore = kalvium70 + uniVivaScore;
  const totalScore = Math.min(100, Math.max(0, Math.round(rawScore)));

  return {
    score: totalScore,
    rawScore,
    kalvium100,
    kalvium70,
    uniVivaScore,
    attendanceScore,
    worklogScore,
    vivaScore,
    isComplete: (hasSlotsPres && hasSlotsCount && hasDaysPres && hasDaysCount && hasViva1 && hasViva2 && hasViva3 && hasUniViva)
  };
}

function evaluateSubject(semKey, sub) {
  const evalType = getSubjectEvalType(semKey, sub);
  const semData = state[semKey] || {};

  if (evalType === 'dropdown') {
    const grade = semData[sub.name] || '';
    if (grade && GRADE_POINTS_MAP[grade] !== undefined) {
      return {
        evalType,
        hasInput: true,
        score: null,
        gradeResult: { grade, points: GRADE_POINTS_MAP[grade] }
      };
    }
    return { evalType, hasInput: false, score: null, gradeResult: null };
  }

  const subState = (typeof semData[sub.name] === 'object' && semData[sub.name] !== null) ? semData[sub.name] : {};
  if (evalType === 'special') {
    const calc = calculateSpecialSem3Score(
      subState.slots_present, subState.slots_counted,
      subState.days_present, subState.days_counted,
      subState.viva1, subState.viva2, subState.viva3,
      subState.uni_viva
    );
    return {
      evalType,
      hasInput: !!calc,
      calc,
      score: calc ? calc.score : null,
      gradeResult: calc ? scoreToGrade(calc.score) : null
    };
  }

  const calc = calculateStandardSem3Score(
    subState.ca1, subState.ca2, subState.ca3, subState.ca4, subState.ca5, subState.att
  );
  return {
    evalType,
    hasInput: !!calc,
    calc,
    score: calc ? calc.score : null,
    gradeResult: calc ? scoreToGrade(calc.score) : null
  };
}

function buildDropdownCardHtml(semKey, sub) {
  const semData = state[semKey] || {};
  const savedGrade = typeof semData[sub.name] === 'string' ? semData[sub.name] : '';

  return `
    <div class="subject-card" data-sem="${semKey}" data-subject-id="${sub.id}">
      <div class="card-header">
        <span class="subject-name">${escapeHtml(sub.name)}</span>
        <span class="credits-badge">${sub.credits} Credits</span>
      </div>
      <div class="select-row">
        <select class="grade-select" data-sem="${semKey}" data-subject-id="${sub.id}" aria-label="Grade for ${escapeHtml(sub.name)}">
          <option value="">-- Select Grade --</option>
          ${GRADE_SCALE.map(g => `
            <option value="${g.grade}" ${savedGrade === g.grade ? 'selected' : ''}>
              Grade ${g.grade} (${g.points} pts)
            </option>
          `).join('')}
        </select>
        <span class="grade-badge" id="badge_${sub.id}">${savedGrade || '-'}</span>
      </div>
    </div>
  `;
}

function buildCaCardHtml(semKey, sub) {
  const semData = state[semKey] || {};
  const subState = (typeof semData[sub.name] === 'object' && semData[sub.name] !== null) ? semData[sub.name] : {};

  const ca1 = subState.ca1 !== undefined ? subState.ca1 : '';
  const ca2 = subState.ca2 !== undefined ? subState.ca2 : '';
  const ca3 = subState.ca3 !== undefined ? subState.ca3 : '';
  const ca4 = subState.ca4 !== undefined ? subState.ca4 : '';
  const ca5 = subState.ca5 !== undefined ? subState.ca5 : '';
  const att = subState.att !== undefined ? subState.att : '';

  const calc = calculateStandardSem3Score(ca1, ca2, ca3, ca4, ca5, att);
  const gradeResult = calc ? scoreToGrade(calc.score) : null;

  const scoreText = calc ? `${calc.score}/100` : '-';
  const gradeText = gradeResult ? `${gradeResult.grade} (${gradeResult.points} pts)` : '-';

  return `
    <div class="subject-card" data-sem="${semKey}" data-subject-id="${sub.id}">
      <div class="card-header">
        <span class="subject-name">${escapeHtml(sub.name)}</span>
        <span class="credits-badge">${sub.credits} Credits</span>
      </div>

      <div class="inputs-grid">
        <div class="input-box">
          <label class="input-label" for="inp_${sub.id}_ca1">CA 1 (/40)</label>
          <input type="number" id="inp_${sub.id}_ca1" class="num-input sem3-input"
            data-sem="${semKey}" data-subject-id="${sub.id}" data-field="ca1" step="any" min="0" max="40"
            placeholder="0-40" value="${escapeHtml(ca1)}">
        </div>
        <div class="input-box">
          <label class="input-label" for="inp_${sub.id}_ca2">CA 2 (/40)</label>
          <input type="number" id="inp_${sub.id}_ca2" class="num-input sem3-input"
            data-sem="${semKey}" data-subject-id="${sub.id}" data-field="ca2" step="any" min="0" max="40"
            placeholder="0-40" value="${escapeHtml(ca2)}">
        </div>
        <div class="input-box">
          <label class="input-label" for="inp_${sub.id}_ca3">CA 3 (/40)</label>
          <input type="number" id="inp_${sub.id}_ca3" class="num-input sem3-input"
            data-sem="${semKey}" data-subject-id="${sub.id}" data-field="ca3" step="any" min="0" max="40"
            placeholder="0-40" value="${escapeHtml(ca3)}">
        </div>
        <div class="input-box">
          <label class="input-label" for="inp_${sub.id}_ca4">CA 4 (/60)</label>
          <input type="number" id="inp_${sub.id}_ca4" class="num-input sem3-input"
            data-sem="${semKey}" data-subject-id="${sub.id}" data-field="ca4" step="any" min="0" max="60"
            placeholder="0-60" value="${escapeHtml(ca4)}">
        </div>
        <div class="input-box">
          <label class="input-label" for="inp_${sub.id}_ca5">CA 5 (/60)</label>
          <input type="number" id="inp_${sub.id}_ca5" class="num-input sem3-input"
            data-sem="${semKey}" data-subject-id="${sub.id}" data-field="ca5" step="any" min="0" max="60"
            placeholder="0-60" value="${escapeHtml(ca5)}">
        </div>
        <div class="input-box">
          <label class="input-label" for="inp_${sub.id}_att">Attendance %</label>
          <input type="number" id="inp_${sub.id}_att" class="num-input sem3-input"
            data-sem="${semKey}" data-subject-id="${sub.id}" data-field="att" min="0" max="100" step="any"
            placeholder="0-100%" value="${escapeHtml(att)}">
        </div>
      </div>

      <div class="card-result-row">
        <span>Score: <strong class="result-val" id="score_${sub.id}">${scoreText}</strong></span>
        <span>Grade: <strong class="result-val" id="gradeBadge_${sub.id}">${gradeText}</strong></span>
      </div>
    </div>
  `;
}

function buildSpecialCardHtml(semKey, sub) {
  const semData = state[semKey] || {};
  const subState = (typeof semData[sub.name] === 'object' && semData[sub.name] !== null) ? semData[sub.name] : {};

  const sp = subState.slots_present !== undefined ? subState.slots_present : '';
  const sc = subState.slots_counted !== undefined ? subState.slots_counted : '';
  const dp = subState.days_present !== undefined ? subState.days_present : '';
  const dc = subState.days_counted !== undefined ? subState.days_counted : '';
  const v1 = subState.viva1 !== undefined ? subState.viva1 : '';
  const v2 = subState.viva2 !== undefined ? subState.viva2 : '';
  const v3 = subState.viva3 !== undefined ? subState.viva3 : '';
  const uniViva = subState.uni_viva !== undefined ? subState.uni_viva : '';

  const calc = calculateSpecialSem3Score(sp, sc, dp, dc, v1, v2, v3, uniViva);
  const gradeResult = calc ? scoreToGrade(calc.score) : null;

  const scoreText = calc ? `${calc.score}/100` : '-';
  const gradeText = gradeResult ? `${gradeResult.grade} (${gradeResult.points} pts)` : '-';
  const kalviumBadge = calc ? `${calc.kalvium70.toFixed(1)} / 70` : '- / 70';
  const uniBadge = calc ? `${calc.uniVivaScore.toFixed(0)} / 30` : '- / 30';

  const infoSvg = `
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="10"></circle>
      <line x1="12" y1="16" x2="12" y2="12"></line>
      <line x1="12" y1="8" x2="12.01" y2="8"></line>
    </svg>
  `;

  const attendanceTooltip = `
    <span class="info-tooltip-wrap">
      <button type="button" class="info-icon-btn btn-open-guidelines" aria-label="Open Attendance Slot Guidelines" title="Click for full guidelines window">${infoSvg}</button>
      <span class="info-tooltip-box" role="tooltip">
        <strong class="tooltip-title">Attendance Slot Rules:</strong>
        <span class="tooltip-item">• <strong>Simulated Work:</strong> 3 hours a day</span>
        <span class="tooltip-item">• <strong>Internship:</strong> 5 hours a day</span>
        <span class="tooltip-item">• <strong>Mon–Fri only</strong> (Sat & Sun excluded)</span>
        <span class="tooltip-copy-hint">(Click icon for full dialog)</span>
      </span>
    </span>
  `;

  const worklogTooltip = `
    <span class="info-tooltip-wrap">
      <button type="button" class="info-icon-btn btn-open-guidelines" aria-label="Open Worklog Guidelines & Search Filter" title="Click for full guidelines window">${infoSvg}</button>
      <span class="info-tooltip-box" role="tooltip">
        <strong class="tooltip-title">Daily Worklog Form Rules:</strong>
        <span class="tooltip-item">• <strong>Limit:</strong> 1 form per day (Mon–Fri only)</span>
        <span class="tooltip-item">• <strong>Email Search Filter:</strong></span>
        <code class="tooltip-filter-chip">${FILTER_QUERY}</code>
        <span class="tooltip-copy-hint">(Click icon for full dialog & copy)</span>
      </span>
    </span>
  `;

  const generalTooltip = `
    <span class="info-tooltip-wrap">
      <button type="button" class="info-icon-btn btn-open-guidelines" aria-label="Open Work & Form Guidelines" title="Click for full guidelines window">${infoSvg}</button>
      <span class="info-tooltip-box" role="tooltip">
        <strong class="tooltip-title">Work & Daily Form Rules:</strong>
        <span class="tooltip-item">• <strong>Simulated:</strong> 3 hrs/day | <strong>Internship:</strong> 5 hrs/day</span>
        <span class="tooltip-item">• Mon–Fri only (Sat & Sun excluded)</span>
        <span class="tooltip-item">• 1 form per day counted</span>
        <span class="tooltip-copy-hint">(Click icon for full dialog)</span>
      </span>
    </span>
  `;

  return `
    <div class="subject-card special-card" data-sem="${semKey}" data-subject-id="${sub.id}" id="specialCard_${sub.id}">
      <div class="card-header">
        <div>
          <div class="subject-title-row">
            <span class="subject-name">${escapeHtml(sub.name)}</span>
            <span class="info-tooltip-wrap">
              <button type="button" class="info-icon-btn btn-open-guidelines" aria-label="Open Work & Journal Guidelines Dialog" title="Click to view full guidelines dialog & search filter">${infoSvg}</button>
              <span class="info-tooltip-box" role="tooltip">
                <strong class="tooltip-title">Work & Journal Guidelines:</strong>
                <span class="tooltip-item">• <strong>Simulated:</strong> 3 hrs/day | <strong>Internship:</strong> 5 hrs/day</span>
                <span class="tooltip-item">• <strong>Mon–Fri only</strong> (Sat & Sun excluded)</span>
                <span class="tooltip-item">• <strong>Forms:</strong> 1 per day counted</span>
                <span class="tooltip-copy-hint">(Click icon for full dialog & filter copy)</span>
              </span>
            </span>
          </div>
          <div class="special-subtitle">Kalvium WI (70%) + University Faculty Viva (30%)</div>
        </div>
        <span class="credits-badge">${sub.credits} Credits</span>
      </div>

      <div class="special-sections-wrap">
        <div class="special-section">
          <div class="special-section-header">
            <span class="special-section-title">Kalvium Component (Scaled to 70) ${generalTooltip}</span>
            <span class="special-section-meta" id="meta_kalvium_${sub.id}">Kalvium: ${kalviumBadge}</span>
          </div>
          <div class="inputs-grid">
            <div class="input-box">
              <label class="input-label" for="inp_${sub.id}_sp">Slots Present</label>
              <input type="number" id="inp_${sub.id}_sp" class="num-input sem3-input"
                data-sem="${semKey}" data-subject-id="${sub.id}" data-field="slots_present" min="0" step="any"
                placeholder="Present" value="${escapeHtml(sp)}">
            </div>
            <div class="input-box">
              <label class="input-label" for="inp_${sub.id}_sc">Slots Counted ${attendanceTooltip}</label>
              <input type="number" id="inp_${sub.id}_sc" class="num-input sem3-input"
                data-sem="${semKey}" data-subject-id="${sub.id}" data-field="slots_counted" min="0" step="any"
                placeholder="Counted" value="${escapeHtml(sc)}">
            </div>
            <div class="input-box">
              <label class="input-label" for="inp_${sub.id}_dp">Logs On-Time ${worklogTooltip}</label>
              <input type="number" id="inp_${sub.id}_dp" class="num-input sem3-input"
                data-sem="${semKey}" data-subject-id="${sub.id}" data-field="days_present" min="0" step="any"
                placeholder="On-time" value="${escapeHtml(dp)}">
            </div>
            <div class="input-box">
              <label class="input-label" for="inp_${sub.id}_dc">Logs Counted ${worklogTooltip}</label>
              <input type="number" id="inp_${sub.id}_dc" class="num-input sem3-input"
                data-sem="${semKey}" data-subject-id="${sub.id}" data-field="days_counted" min="0" step="any"
                placeholder="Counted" value="${escapeHtml(dc)}">
            </div>
            <div class="input-box">
              <label class="input-label" for="inp_${sub.id}_v1">Viva 1 (/25)</label>
              <input type="number" id="inp_${sub.id}_v1" class="num-input sem3-input"
                data-sem="${semKey}" data-subject-id="${sub.id}" data-field="viva1" min="0" max="25" step="any"
                placeholder="0-25" value="${escapeHtml(v1)}">
            </div>
            <div class="input-box">
              <label class="input-label" for="inp_${sub.id}_v2">Viva 2 (/25)</label>
              <input type="number" id="inp_${sub.id}_v2" class="num-input sem3-input"
                data-sem="${semKey}" data-subject-id="${sub.id}" data-field="viva2" min="0" max="25" step="any"
                placeholder="0-25" value="${escapeHtml(v2)}">
            </div>
            <div class="input-box">
              <label class="input-label" for="inp_${sub.id}_v3">Viva 3 (/25)</label>
              <input type="number" id="inp_${sub.id}_v3" class="num-input sem3-input"
                data-sem="${semKey}" data-subject-id="${sub.id}" data-field="viva3" min="0" max="25" step="any"
                placeholder="0-25" value="${escapeHtml(v3)}">
            </div>
          </div>
        </div>

        <div class="special-section">
          <div class="special-section-header">
            <span class="special-section-title">University Faculty Viva (30 Marks)</span>
            <span class="special-section-meta" id="meta_uni_${sub.id}">Uni: ${uniBadge}</span>
          </div>
          <div class="inputs-grid" style="grid-template-columns: minmax(130px, 200px);">
            <div class="input-box">
              <label class="input-label" for="inp_${sub.id}_univiva">Faculty Viva (/30)</label>
              <input type="number" id="inp_${sub.id}_univiva" class="num-input sem3-input"
                data-sem="${semKey}" data-subject-id="${sub.id}" data-field="uni_viva" min="0" max="30" step="any"
                placeholder="0-30" value="${escapeHtml(uniViva)}">
            </div>
          </div>
        </div>
      </div>

      <div class="card-result-row">
        <span>Score: <strong class="result-val" id="score_${sub.id}">${scoreText}</strong></span>
        <span>Grade: <strong class="result-val" id="gradeBadge_${sub.id}">${gradeText}</strong></span>
      </div>
    </div>
  `;
}

function renderSemesterGrid(semKey, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const sem = SEMESTER_DATA[semKey];
  if (!sem) return;

  if (!sem.subjects || sem.subjects.length === 0) {
    container.innerHTML = `
      <div class="empty-sem-card">
        <p>No subjects configured for <strong>${escapeHtml(sem.name)}</strong> yet.</p>
        <button type="button" class="btn-got-it btn-open-curriculum-inline" data-sem="${semKey}">+ Add Subjects</button>
      </div>
    `;
    return;
  }

  container.innerHTML = sem.subjects.map(sub => {
    const evalType = getSubjectEvalType(semKey, sub);
    if (evalType === 'special') return buildSpecialCardHtml(semKey, sub);
    if (evalType === 'ca') return buildCaCardHtml(semKey, sub);
    return buildDropdownCardHtml(semKey, sub);
  }).join('');
}

function renderDropdownSemester(semKey, containerId) {
  renderSemesterGrid(semKey, containerId);
}

function renderSem3() {
  renderSemesterGrid('sem3', 'sem3SubjectsContainer');
}

function renderTabs() {
  const nav = document.getElementById('tabsNav');
  if (!nav) return;

  const keys = getSortedSemKeys();
  const buttonsHtml = keys.map(semKey => {
    const sem = SEMESTER_DATA[semKey];
    const isActive = state.activeTab === semKey;
    const capKey = semKey.charAt(0).toUpperCase() + semKey.slice(1);
    return `
      <button class="tab-btn ${isActive ? 'active' : ''}" id="tab${capKey}" role="tab"
        aria-selected="${isActive ? 'true' : 'false'}" data-tab="${semKey}">
        <span class="tab-label">${escapeHtml(sem.name)}</span>
        <span class="tab-sgpa-pill" id="${semKey}TabSgpa">-</span>
      </button>
    `;
  }).join('');

  const nextNum = getNextAvailableSemNumber();
  const addBtnHtml = nextNum
    ? `<button type="button" class="tab-add-sem-btn" id="btnQuickAddSem" title="Add Semester ${nextNum}">+ Sem ${nextNum}</button>`
    : '';

  nav.innerHTML = buttonsHtml + addBtnHtml;
}

function renderAllPanels() {
  const mainContainer = document.getElementById('mainPanelsContainer');
  if (!mainContainer) return;

  const keys = getSortedSemKeys();
  const canDeleteAny = keys.length > 1;
  mainContainer.innerHTML = keys.map(semKey => {
    const sem = SEMESTER_DATA[semKey];
    const capKey = semKey.charAt(0).toUpperCase() + semKey.slice(1);
    const isActive = state.activeTab === semKey;
    const gridId = semKey === 'sem3' ? 'sem3SubjectsContainer' : `${semKey}SubjectsGrid`;
    const totalCr = getSemesterTotalCredits(semKey);
    const subCount = sem.subjects ? sem.subjects.length : 0;
    const showDeleteBtn = canDeleteAny && semKey !== 'sem1';

    return `
      <section class="tab-panel ${isActive ? 'active' : ''}" id="panel${capKey}" role="tabpanel" ${isActive ? '' : 'hidden'}>
        <div class="sem-quick-bar">
          <div class="sem-quick-meta">
            <strong class="sem-quick-title">${escapeHtml(sem.name)}</strong>
            <span class="credits-badge">${totalCr} Credits</span>
            <span class="sem-quick-count">${subCount} Subject${subCount === 1 ? '' : 's'}</span>
          </div>
          <div class="sem-quick-actions">
            <button type="button" class="sem-bar-btn btn-inline-add-integrated" data-sem="${semKey}" title="Add Integrated Work with a Partner Company (70+30) to ${escapeHtml(sem.name)}">
              + Integrated Work (70+30)
            </button>
            <button type="button" class="sem-bar-btn btn-open-curriculum-inline" data-sem="${semKey}" title="Customize subjects and credits in ${escapeHtml(sem.name)}">
              Edit Subjects
            </button>
            ${showDeleteBtn ? `
              <button type="button" class="sem-bar-btn sem-bar-btn-danger btn-inline-delete-sem" data-sem="${semKey}" title="Delete ${escapeHtml(sem.name)}">
                Delete ${escapeHtml(sem.name)}
              </button>
            ` : ''}
          </div>
        </div>
        <div class="subjects-grid" id="${gridId}"></div>
      </section>
    `;
  }).join('');

  keys.forEach(semKey => {
    const gridId = semKey === 'sem3' ? 'sem3SubjectsContainer' : `${semKey}SubjectsGrid`;
    renderSemesterGrid(semKey, gridId);
  });
}

function getNextAvailableSemNumber() {
  for (let n = 1; n <= 8; n++) {
    if (!SEMESTER_DATA[`sem${n}`]) return n;
  }
  return null;
}

function computeSemesterMetrics(semKey) {
  const sem = SEMESTER_DATA[semKey];
  if (!sem) return { totalCredits: 0, weighted: 0, hasAny: false, sgpa: null };
  const totalCredits = getSemesterTotalCredits(semKey);
  let weighted = 0;
  let hasAny = false;

  sem.subjects.forEach(sub => {
    const res = evaluateSubject(semKey, sub);
    if (res.hasInput && res.gradeResult) {
      weighted += (parseFloat(sub.credits) || 0) * res.gradeResult.points;
      hasAny = true;
    }
  });

  const sgpa = (hasAny && totalCredits > 0) ? (weighted / totalCredits) : null;
  return { totalCredits, weighted, hasAny, sgpa };
}

function recalculateAll() {
  const keys = getSortedSemKeys();
  const metrics = {};

  keys.forEach(semKey => {
    metrics[semKey] = computeSemesterMetrics(semKey);
  });

  // Overall CGPA for Sem 1 & Sem 2 (adapts dynamically if Sem 1 or Sem 2 is deleted)
  const hasSem1Obj = !!SEMESTER_DATA.sem1;
  const hasSem2Obj = !!SEMESTER_DATA.sem2;
  const sem1Metrics = metrics.sem1 || { totalCredits: 0, weighted: 0, hasAny: false };
  const sem2Metrics = metrics.sem2 || { totalCredits: 0, weighted: 0, hasAny: false };
  const sem1And2TotalCredits = sem1Metrics.totalCredits + sem2Metrics.totalCredits;
  const hasAnySem1Or2 = sem1Metrics.hasAny || sem2Metrics.hasAny;
  const sem1And2Cgpa = (hasAnySem1Or2 && sem1And2TotalCredits > 0)
    ? ((sem1Metrics.weighted + sem2Metrics.weighted) / sem1And2TotalCredits)
    : null;

  // Overall CGPA across ALL active semesters (Sub display in header)
  let allTotalCredits = 0;
  let allWeighted = 0;
  let hasAnyAll = false;
  keys.forEach(semKey => {
    allTotalCredits += metrics[semKey].totalCredits;
    allWeighted += metrics[semKey].weighted;
    if (metrics[semKey].hasAny) hasAnyAll = true;
  });
  const allCgpa = (hasAnyAll && allTotalCredits > 0) ? (allWeighted / allTotalCredits) : null;

  // Update Header CGPA Displays
  const cgpaMainLabel = document.getElementById('cgpaMainLabel');
  const cgpaDisplay = document.getElementById('cgpaDisplay');
  const cgpaAllSemsLabel = document.getElementById('cgpaAllSemsLabel');
  const cgpaAllSemsDisplay = document.getElementById('cgpaAllSemsDisplay');

  if (cgpaMainLabel) {
    if (hasSem1Obj && hasSem2Obj) cgpaMainLabel.textContent = 'Overall CGPA (Sem 1 & 2):';
    else if (hasSem1Obj) cgpaMainLabel.textContent = 'Overall CGPA (Sem 1):';
    else if (hasSem2Obj) cgpaMainLabel.textContent = 'Overall CGPA (Sem 2):';
    else cgpaMainLabel.textContent = 'Overall CGPA:';
  }
  if (cgpaDisplay) {
    const mainVal = (hasSem1Obj || hasSem2Obj) ? sem1And2Cgpa : allCgpa;
    cgpaDisplay.textContent = mainVal !== null ? mainVal.toFixed(2) : '0.00';
  }
  if (cgpaAllSemsLabel) {
    cgpaAllSemsLabel.textContent = `All ${keys.length} Sem${keys.length === 1 ? '' : 's'}:`;
  }
  if (cgpaAllSemsDisplay) {
    cgpaAllSemsDisplay.textContent = allCgpa !== null ? allCgpa.toFixed(2) : '0.00';
  }

  // Update Tab Sub-pills
  keys.forEach(semKey => {
    const tabPill = document.getElementById(`${semKey}TabSgpa`);
    if (tabPill) {
      tabPill.textContent = metrics[semKey].sgpa !== null ? metrics[semKey].sgpa.toFixed(2) : '-';
    }
  });

  // Update Current Active Semester Card
  const currentSemLabel = document.getElementById('currentSemLabel');
  const currentSemDisplay = document.getElementById('currentSemSgpaDisplay');
  const activeSem = SEMESTER_DATA[state.activeTab];
  const activeMetrics = metrics[state.activeTab];

  if (currentSemLabel && activeSem) {
    currentSemLabel.textContent = `${activeSem.name} SGPA`;
  }
  if (currentSemDisplay) {
    currentSemDisplay.textContent = (activeMetrics && activeMetrics.sgpa !== null)
      ? activeMetrics.sgpa.toFixed(2)
      : '0.00';
  }

  saveToLocalStorage();
}

function saveToLocalStorage() {
  try {
    getSortedSemKeys().forEach(semKey => {
      localStorage.setItem(`sgpa_${semKey}`, JSON.stringify(state[semKey] || {}));
    });
    localStorage.setItem('sgpa_active_tab', state.activeTab);
    localStorage.setItem('sgpa_integrated_compact', state.integratedCompact ? 'true' : 'false');
    localStorage.setItem('sgpa_curriculum', JSON.stringify(SEMESTER_DATA));
    localStorage.setItem('sgpa_student_profile', JSON.stringify(state.studentProfile));
  } catch (e) {
    console.error('Error saving to localStorage:', e);
  }
}

function loadFromLocalStorage() {
  try {
    const savedCurriculum = localStorage.getItem('sgpa_curriculum');
    if (savedCurriculum) {
      const parsed = JSON.parse(savedCurriculum);
      if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
        SEMESTER_DATA = parsed;
      }
    }

    getSortedSemKeys().forEach(semKey => {
      getSemesterTotalCredits(semKey);
      const savedSem = localStorage.getItem(`sgpa_${semKey}`);
      state[semKey] = savedSem ? JSON.parse(savedSem) : {};
    });

    // Clean up legacy sprint keys if present
    if (state.sem3) {
      const specialObj = state.sem3['Integrated Work with a Partner Company-I'];
      if (specialObj && (specialObj.sprint1 !== undefined || specialObj.sprint2 !== undefined || specialObj.sprint3 !== undefined)) {
        delete specialObj.sprint1;
        delete specialObj.sprint2;
        delete specialObj.sprint3;
        delete specialObj.viva;
      }
    }

    const savedTab = localStorage.getItem('sgpa_active_tab');
    const savedCompact = localStorage.getItem('sgpa_integrated_compact');
    const savedProfile = localStorage.getItem('sgpa_student_profile');

    if (savedTab && SEMESTER_DATA[savedTab]) state.activeTab = savedTab;
    if (savedCompact !== null) state.integratedCompact = (savedCompact === 'true');
    if (savedProfile) {
      const p = JSON.parse(savedProfile);
      state.studentProfile = {
        name: p.name || '',
        rollNo: p.rollNo || '',
        program: p.program || ''
      };
    }
  } catch (e) {
    console.error('Error loading from localStorage:', e);
  }
}

function switchTab(tabId) {
  if (!SEMESTER_DATA[tabId]) {
    const keys = getSortedSemKeys();
    tabId = keys[0] || 'sem1';
  }
  state.activeTab = tabId;

  document.querySelectorAll('.tab-btn').forEach(btn => {
    const isSelected = btn.dataset.tab === tabId;
    btn.classList.toggle('active', isSelected);
    btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
  });

  document.querySelectorAll('.tab-panel').forEach(panel => {
    const capKey = tabId.charAt(0).toUpperCase() + tabId.slice(1);
    const isTarget = panel.id === `panel${capKey}`;
    panel.classList.toggle('active', isTarget);
    if (isTarget) {
      panel.removeAttribute('hidden');
    } else {
      panel.setAttribute('hidden', '');
    }
  });

  recalculateAll();
}

/* ==========================================================================
   Feature 2: Target SGPA Goal Calculator
   ========================================================================== */

function analyzeSubjectCapability(semKey, sub) {
  const evalType = getSubjectEvalType(semKey, sub);
  const credits = parseFloat(sub.credits) || 0;
  const semData = state[semKey] || {};
  const subState = semData[sub.name];

  if (evalType === 'dropdown') {
    const savedGrade = typeof subState === 'string' ? subState : '';
    const hasGrade = !!(savedGrade && GRADE_POINTS_MAP[savedGrade] !== undefined);
    const currentPoints = hasGrade ? GRADE_POINTS_MAP[savedGrade] : 0;
    const minPoints = currentPoints;
    const maxPoints = hasGrade ? currentPoints : 10;

    return {
      semKey,
      semName: SEMESTER_DATA[semKey].name,
      sub,
      evalType,
      credits,
      isComplete: hasGrade,
      currentPoints,
      currentGrade: hasGrade ? savedGrade : null,
      currentScore: null,
      lockedRawScore: 0,
      minPoints,
      maxPoints,
      maxScore: 100,
      remainingFields: hasGrade ? [] : ['Letter Grade'],
      costForTier: (tier) => {
        if (tier.points <= currentPoints) return 0;
        return tier.min;
      },
      describeTarget: (tier) => {
        if (hasGrade) {
          return `Entered grade: <strong>${savedGrade} (${currentPoints} pts)</strong>`;
        }
        return `Select <strong>Grade ${tier.grade} (${tier.points} pts)</strong>`;
      }
    };
  }

  const s = (typeof subState === 'object' && subState !== null) ? subState : {};

  if (evalType === 'special') {
    const hasSp = s.slots_present !== '' && s.slots_present !== undefined && s.slots_present !== null && !isNaN(parseFloat(s.slots_present));
    const hasSc = s.slots_counted !== '' && s.slots_counted !== undefined && s.slots_counted !== null && !isNaN(parseFloat(s.slots_counted));
    const hasDp = s.days_present !== '' && s.days_present !== undefined && s.days_present !== null && !isNaN(parseFloat(s.days_present));
    const hasDc = s.days_counted !== '' && s.days_counted !== undefined && s.days_counted !== null && !isNaN(parseFloat(s.days_counted));
    const hasV1 = s.viva1 !== '' && s.viva1 !== undefined && s.viva1 !== null && !isNaN(parseFloat(s.viva1));
    const hasV2 = s.viva2 !== '' && s.viva2 !== undefined && s.viva2 !== null && !isNaN(parseFloat(s.viva2));
    const hasV3 = s.viva3 !== '' && s.viva3 !== undefined && s.viva3 !== null && !isNaN(parseFloat(s.viva3));
    const hasUni = s.uni_viva !== '' && s.uni_viva !== undefined && s.uni_viva !== null && !isNaN(parseFloat(s.uni_viva));

    const calc = calculateSpecialSem3Score(s.slots_present, s.slots_counted, s.days_present, s.days_counted, s.viva1, s.viva2, s.viva3, s.uni_viva);
    const currentScore = calc ? calc.score : 0;
    const lockedRawScore = calc ? calc.rawScore : 0;
    const currentGradeObj = calc ? scoreToGrade(calc.score) : null;
    const currentPoints = currentGradeObj ? currentGradeObj.points : 0;

    let maxAtt70 = 17.5;
    if (hasSp && hasSc && parseFloat(s.slots_counted) > 0) {
      maxAtt70 = (Math.min(parseFloat(s.slots_counted), Math.max(0, parseFloat(s.slots_present))) / parseFloat(s.slots_counted)) * 25 * 0.7;
    }
    let maxWork70 = 17.5;
    if (hasDp && hasDc && parseFloat(s.days_counted) > 0) {
      maxWork70 = (Math.min(parseFloat(s.days_counted), Math.max(0, parseFloat(s.days_present))) / parseFloat(s.days_counted)) * 25 * 0.7;
    }
    const v1Max = hasV1 ? Math.min(25, Math.max(0, parseFloat(s.viva1))) : 25;
    const v2Max = hasV2 ? Math.min(25, Math.max(0, parseFloat(s.viva2))) : 25;
    const v3Max = hasV3 ? Math.min(25, Math.max(0, parseFloat(s.viva3))) : 25;
    const maxViva70 = ((v1Max + v2Max + v3Max) / 3) * 2 * 0.7;
    const maxUni = hasUni ? Math.min(30, Math.max(0, parseFloat(s.uni_viva))) : 30;

    const maxRawScore = maxAtt70 + maxWork70 + maxViva70 + maxUni;
    const maxScore = Math.min(100, Math.round(maxRawScore));
    const maxPoints = scoreToGrade(maxScore).points;

    const remainingFields = [];
    if (!(hasSp && hasSc)) remainingFields.push('Attendance Slots');
    if (!(hasDp && hasDc)) remainingFields.push('Worklog Days');
    if (!hasV1) remainingFields.push('Viva 1');
    if (!hasV2) remainingFields.push('Viva 2');
    if (!hasV3) remainingFields.push('Viva 3');
    if (!hasUni) remainingFields.push('Uni Viva (/30)');

    return {
      semKey,
      semName: SEMESTER_DATA[semKey].name,
      sub,
      evalType,
      credits,
      isComplete: remainingFields.length === 0,
      currentPoints,
      currentGrade: currentGradeObj ? currentGradeObj.grade : null,
      currentScore: calc ? calc.score : null,
      lockedRawScore,
      minPoints: currentPoints,
      maxPoints,
      maxScore,
      remainingFields,
      costForTier: (tier) => {
        if (tier.points <= currentPoints) return 0;
        const minRawThreshold = tier.min > 0 ? (tier.min - 0.5) : 0;
        return Math.max(0, minRawThreshold - lockedRawScore);
      },
      describeTarget: (tier) => {
        if (calc && tier.points <= currentPoints) {
          return `Already meets target (Current: <strong>${currentScore}/100</strong>, Grade ${currentGradeObj.grade})`;
        }
        const neededTotal = tier.min;
        const minRawThreshold = neededTotal > 0 ? (neededTotal - 0.5) : 0;
        const delta = Math.max(0, minRawThreshold - lockedRawScore);
        if (remainingFields.length === 0) {
          return `All fields entered (Current: ${currentScore}/100; target needs ${neededTotal}/100)`;
        }
        const maxGain = Math.max(0.01, maxRawScore - lockedRawScore);
        const pct = Math.min(100, Math.ceil(Math.max(0, (delta / maxGain) * 100) - 1e-9));
        return `Reach <strong>${neededTotal}/100</strong> (+${delta.toFixed(1)} scaled pts, ~<strong>${pct}%</strong> in remaining: ${remainingFields.join(', ')})`;
      }
    };
  }

  // Standard CA Subject
  const hasC1 = s.ca1 !== '' && s.ca1 !== undefined && s.ca1 !== null && !isNaN(parseFloat(s.ca1));
  const hasC2 = s.ca2 !== '' && s.ca2 !== undefined && s.ca2 !== null && !isNaN(parseFloat(s.ca2));
  const hasC3 = s.ca3 !== '' && s.ca3 !== undefined && s.ca3 !== null && !isNaN(parseFloat(s.ca3));
  const hasC4 = s.ca4 !== '' && s.ca4 !== undefined && s.ca4 !== null && !isNaN(parseFloat(s.ca4));
  const hasC5 = s.ca5 !== '' && s.ca5 !== undefined && s.ca5 !== null && !isNaN(parseFloat(s.ca5));
  const hasAtt = s.att !== '' && s.att !== undefined && s.att !== null && !isNaN(parseFloat(s.att));

  const calc = calculateStandardSem3Score(s.ca1, s.ca2, s.ca3, s.ca4, s.ca5, s.att);
  const currentScore = calc ? calc.score : 0;
  const lockedRawScore = calc ? calc.rawScore : 0;
  const currentGradeObj = calc ? scoreToGrade(calc.score) : null;
  const currentPoints = currentGradeObj ? currentGradeObj.points : 0;

  const missingCAs = [];
  if (!hasC1) missingCAs.push({ label: 'CA1', max: 40 });
  if (!hasC2) missingCAs.push({ label: 'CA2', max: 40 });
  if (!hasC3) missingCAs.push({ label: 'CA3', max: 40 });
  if (!hasC4) missingCAs.push({ label: 'CA4', max: 60 });
  if (!hasC5) missingCAs.push({ label: 'CA5', max: 60 });

  const remainingCaScaledMax = missingCAs.length * 19;
  const remainingAttMax = hasAtt ? 0 : 5;
  const maxRawScore = lockedRawScore + remainingCaScaledMax + remainingAttMax;
  const maxScore = Math.min(100, Math.round(maxRawScore));
  const maxPoints = scoreToGrade(maxScore).points;

  const remainingFields = missingCAs.map(c => `${c.label} (/${c.max})`);
  if (!hasAtt) remainingFields.push('Att %');

  return {
    semKey,
    semName: SEMESTER_DATA[semKey].name,
    sub,
    evalType,
    credits,
    isComplete: remainingFields.length === 0,
    currentPoints,
    currentGrade: currentGradeObj ? currentGradeObj.grade : null,
    currentScore: calc ? calc.score : null,
    lockedRawScore,
    minPoints: currentPoints,
    maxPoints,
    maxScore,
    remainingFields,
    costForTier: (tier) => {
      if (tier.points <= currentPoints) return 0;
      const minRawThreshold = tier.min > 0 ? (tier.min - 0.5) : 0;
      return Math.max(0, minRawThreshold - lockedRawScore);
    },
    describeTarget: (tier) => {
      if (calc && tier.points <= currentPoints) {
        return `Already meets target (Current: <strong>${currentScore}/100</strong>, Grade ${currentGradeObj.grade})`;
      }
      const neededTotal = tier.min;
      const minRawThreshold = neededTotal > 0 ? (neededTotal - 0.5) : 0;
      const neededScaled = Math.max(0, minRawThreshold - lockedRawScore);
      if (remainingFields.length === 0) {
        return `All CAs entered (Current: ${currentScore}/100; target needs ${neededTotal}/100)`;
      }
      const attTierFor = (m) => (m <= 0 ? 'Any' : m <= 2 ? '75%+' : m <= 3 ? '80%+' : m <= 4 ? '85%+' : '90%+');
      if (missingCAs.length === 0) {
        const neededAttMarks = Math.max(0, Math.ceil(neededScaled - 1e-9));
        return `Need <strong>${neededTotal}/100</strong> → Maintain <strong>${attTierFor(neededAttMarks)} Attendance</strong>`;
      }

      if (!hasAtt && neededScaled <= remainingAttMax) {
        const neededAttMarks = Math.max(0, Math.ceil(neededScaled - 1e-9));
        return `Reach <strong>${neededTotal}/100</strong> → <strong>${attTierFor(neededAttMarks)} Attendance</strong> (0 needed in remaining CAs)`;
      }

      const caNeededWithMaxAtt = Math.min(remainingCaScaledMax, Math.max(0, neededScaled - remainingAttMax));
      const avgRatio = remainingCaScaledMax > 0 ? Math.min(1, Math.max(0, caNeededWithMaxAtt / remainingCaScaledMax)) : 0;
      const formatMinMark = (rawMark, maxMark) => {
        const stepped = Math.min(maxMark, Math.max(0, Math.ceil((rawMark - 1e-9) * 10) / 10));
        return Number.isInteger(stepped) ? String(stepped) : stepped.toFixed(1);
      };
      const perCaParts = missingCAs.map(c => `${c.label}: <strong>${formatMinMark(avgRatio * c.max, c.max)}/${c.max}</strong>`);
      const attNote = !hasAtt ? ' + <strong>≥90% Att</strong>' : '';
      return `Reach <strong>${neededTotal}/100</strong> → Min (${perCaParts.join(', ')}${attNote})`;
    }
  };
}

function toDisplay2(val) {
  return parseFloat(Number(val).toFixed(2));
}

function solveGoalCapabilities(capabilities, totalCredits, targetVal) {
  if (!capabilities.length || totalCredits <= 0) {
    return { status: 'empty', items: [], currentVal: 0, maxPossibleVal: 0, targetVal, projectedVal: 0 };
  }

  const currentWeighted = capabilities.reduce((sum, c) => sum + c.credits * c.currentPoints, 0);
  const maxPossibleWeighted = capabilities.reduce((sum, c) => sum + c.credits * c.maxPoints, 0);

  const currentVal = currentWeighted / totalCredits;
  const maxPossibleVal = maxPossibleWeighted / totalCredits;
  const target2 = toDisplay2(targetVal);

  // Encourage every passable subject to at least pass (Grade D = 4 pts, avoiding E/F)
  const getFloorPoints = (c) => (c.maxPoints >= 4 ? Math.max(c.currentPoints, 4) : c.currentPoints);
  const allPassableAlreadyPassing = capabilities.every(c => c.currentPoints >= getFloorPoints(c));

  if (toDisplay2(currentVal) >= target2 && allPassableAlreadyPassing) {
    return {
      status: 'achieved',
      currentVal,
      maxPossibleVal,
      targetVal,
      projectedVal: currentVal,
      items: capabilities.map(c => {
        const tier = GRADE_SCALE.find(g => g.points === c.currentPoints) || GRADE_SCALE[GRADE_SCALE.length - 1];
        return { cap: c, targetTier: tier, actionHtml: c.describeTarget(tier) };
      })
    };
  }

  if (toDisplay2(maxPossibleVal) < target2) {
    return {
      status: 'unreachable',
      currentVal,
      maxPossibleVal,
      targetVal,
      projectedVal: maxPossibleVal,
      items: capabilities.map(c => {
        const tier = GRADE_SCALE.find(g => g.points === c.maxPoints) || GRADE_SCALE[0];
        return { cap: c, targetTier: tier, actionHtml: c.describeTarget(tier) };
      })
    };
  }

  // Exact DP when all credits are integers; greedy fallback for fractional credits
  const allIntegers = capabilities.every(c => Number.isInteger(c.credits));
  let chosenTiers = null;

  if (allIntegers) {
    const maxW = Math.round(maxPossibleWeighted);
    let dp = new Array(maxW + 1).fill(Infinity);
    let choiceTable = Array.from({ length: capabilities.length }, () => new Array(maxW + 1).fill(null));
    dp[0] = 0;

    capabilities.forEach((cap, idx) => {
      const nextDp = new Array(maxW + 1).fill(Infinity);
      const candidates = [];
      const floorPts = getFloorPoints(cap);
      const floorTier = GRADE_SCALE.find(g => g.points === floorPts) || GRADE_SCALE[GRADE_SCALE.length - 1];

      candidates.push({ tier: floorTier, cost: cap.costForTier(floorTier) });
      GRADE_SCALE.forEach(g => {
        if (g.points > floorPts && g.points <= cap.maxPoints) {
          candidates.push({ tier: g, cost: cap.costForTier(g) });
        }
      });

      for (let w = 0; w <= maxW; w++) {
        if (dp[w] === Infinity) continue;
        for (const cand of candidates) {
          const nw = w + cap.credits * cand.tier.points;
          if (nw <= maxW) {
            const newCost = dp[w] + cand.cost;
            if (newCost < nextDp[nw]) {
              nextDp[nw] = newCost;
              choiceTable[idx][nw] = { prevW: w, tier: cand.tier };
            }
          }
        }
      }
      dp = nextDp;
    });

    let bestW = -1;
    let bestCost = Infinity;
    for (let w = 0; w <= maxW; w++) {
      if (toDisplay2(w / totalCredits) >= target2 && dp[w] < bestCost) {
        bestCost = dp[w];
        bestW = w;
      }
    }

    if (bestW !== -1) {
      chosenTiers = new Array(capabilities.length);
      let curW = bestW;
      for (let idx = capabilities.length - 1; idx >= 0; idx--) {
        const rec = choiceTable[idx][curW];
        chosenTiers[idx] = rec.tier;
        curW = rec.prevW;
      }
    }
  }

  if (!chosenTiers) {
    chosenTiers = capabilities.map(c => {
      const floorPts = getFloorPoints(c);
      return GRADE_SCALE.find(g => g.points === floorPts) || GRADE_SCALE[GRADE_SCALE.length - 1];
    });
    let weightedNow = capabilities.reduce((sum, c, idx) => sum + c.credits * chosenTiers[idx].points, 0);
    while (toDisplay2(weightedNow / totalCredits) < target2) {
      let bestIdx = -1;
      let bestRatio = -1;
      let bestNextTier = null;

      capabilities.forEach((cap, idx) => {
        const curPts = chosenTiers[idx].points;
        const higher = GRADE_SCALE
          .filter(g => g.points > curPts && g.points <= cap.maxPoints)
          .sort((a, b) => a.points - b.points);
        if (higher.length > 0) {
          const nextTier = higher[0];
          const deltaW = cap.credits * (nextTier.points - curPts);
          const deltaCost = Math.max(0.1, cap.costForTier(nextTier) - cap.costForTier(chosenTiers[idx]));
          const ratio = deltaW / deltaCost;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestIdx = idx;
            bestNextTier = nextTier;
          }
        }
      });

      if (bestIdx === -1) break;
      weightedNow += capabilities[bestIdx].credits * (bestNextTier.points - chosenTiers[bestIdx].points);
      chosenTiers[bestIdx] = bestNextTier;
    }
  }

  const projectedWeighted = capabilities.reduce((sum, c, idx) => sum + c.credits * chosenTiers[idx].points, 0);
  return {
    status: 'achievable',
    currentVal,
    maxPossibleVal,
    targetVal,
    projectedVal: projectedWeighted / totalCredits,
    items: capabilities.map((c, idx) => ({
      cap: c,
      targetTier: chosenTiers[idx],
      actionHtml: c.describeTarget(chosenTiers[idx])
    }))
  };
}

function calculateTargetSgpaPlan(semKey, targetSgpa) {
  const sem = SEMESTER_DATA[semKey];
  if (!sem || !sem.subjects.length) {
    return { status: 'empty', items: [], currentSgpa: 0, maxPossibleSgpa: 0, targetSgpa, projectedSgpa: 0 };
  }
  const totalCredits = getSemesterTotalCredits(semKey);
  const capabilities = sem.subjects.map(sub => analyzeSubjectCapability(semKey, sub));
  const res = solveGoalCapabilities(capabilities, totalCredits, targetSgpa);
  return {
    ...res,
    currentSgpa: res.currentVal,
    maxPossibleSgpa: res.maxPossibleVal,
    targetSgpa: res.targetVal,
    projectedSgpa: res.projectedVal
  };
}

function calculateTargetCgpaPlan(targetCgpa) {
  const keys = getSortedSemKeys();
  const capabilities = [];
  let totalCredits = 0;

  keys.forEach(semKey => {
    const sem = SEMESTER_DATA[semKey];
    if (!sem || !sem.subjects) return;
    totalCredits += getSemesterTotalCredits(semKey);
    sem.subjects.forEach(sub => {
      capabilities.push(analyzeSubjectCapability(semKey, sub));
    });
  });

  const res = solveGoalCapabilities(capabilities, totalCredits, targetCgpa);

  const semBreakdowns = keys.map(semKey => {
    const sem = SEMESTER_DATA[semKey];
    const semCr = getSemesterTotalCredits(semKey);
    const semItems = res.items.filter(it => it.cap.semKey === semKey);
    const curW = semItems.reduce((s, it) => s + it.cap.credits * it.cap.currentPoints, 0);
    const reqW = semItems.reduce((s, it) => s + it.cap.credits * it.targetTier.points, 0);
    return {
      semKey,
      name: sem.name,
      credits: semCr,
      currentSgpa: semCr > 0 ? curW / semCr : 0,
      targetSgpa: semCr > 0 ? reqW / semCr : 0
    };
  });

  return {
    ...res,
    currentCgpa: res.currentVal,
    maxPossibleCgpa: res.maxPossibleVal,
    targetCgpa: res.targetVal,
    projectedCgpa: res.projectedVal,
    semBreakdowns
  };
}

function setGoalInputToMaxForScope(scope) {
  const targetInput = document.getElementById('goalTargetInput');
  if (!targetInput) return;
  const plan = scope === 'cgpa' ? calculateTargetCgpaPlan(10) : calculateTargetSgpaPlan(scope, 10);
  if (plan.status !== 'empty') {
    const maxVal = scope === 'cgpa' ? plan.maxPossibleCgpa : plan.maxPossibleSgpa;
    targetInput.value = maxVal.toFixed(2);
  }
}

function openGoalModal() {
  const modal = document.getElementById('goalModal');
  const semSelect = document.getElementById('goalSemSelect');
  if (!modal || !semSelect) return;

  const keys = getSortedSemKeys();
  const totalAllCr = keys.reduce((s, k) => s + getSemesterTotalCredits(k), 0);
  const semOptions = keys.map(k =>
    `<option value="${k}" ${k === state.activeTab ? 'selected' : ''}>${escapeHtml(SEMESTER_DATA[k].name)} SGPA (${getSemesterTotalCredits(k)} Credits)</option>`
  ).join('');
  const cgpaOption = `<option value="cgpa">Overall CGPA — All ${keys.length} Sem${keys.length === 1 ? '' : 's'} (${totalAllCr} Credits)</option>`;

  semSelect.innerHTML = semOptions + cgpaOption;
  semSelect.value = state.activeTab && SEMESTER_DATA[state.activeTab] ? state.activeTab : (keys[0] || 'cgpa');

  setGoalInputToMaxForScope(semSelect.value);
  renderGoalPlan();
  modal.removeAttribute('hidden');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeGoalModal() {
  const modal = document.getElementById('goalModal');
  if (modal) {
    modal.setAttribute('hidden', '');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
}

function renderGoalPlan() {
  const semSelect = document.getElementById('goalSemSelect');
  const targetInput = document.getElementById('goalTargetInput');
  const targetLabel = document.getElementById('goalTargetLabel');
  const banner = document.getElementById('goalSummaryBanner');
  const listEl = document.getElementById('goalBreakdownList');
  if (!semSelect || !targetInput || !banner || !listEl) return;

  const scope = semSelect.value || state.activeTab;
  const isCgpaMode = scope === 'cgpa';
  const metricLabel = isCgpaMode ? 'CGPA' : 'SGPA';

  if (targetLabel) {
    targetLabel.textContent = `Desired ${metricLabel} (0 – 10)`;
  }

  let target = parseFloat(targetInput.value);
  if (isNaN(target)) target = 8.5;
  target = Math.min(10, Math.max(0, target));

  const plan = isCgpaMode
    ? calculateTargetCgpaPlan(target)
    : calculateTargetSgpaPlan(scope, target);

  if (plan.status === 'empty') {
    banner.className = 'goal-summary-banner goal-status-warn';
    banner.innerHTML = 'No subjects or credits found. Add subjects via <strong>Customize</strong> first.';
    listEl.innerHTML = '';
    return;
  }

  const currentVal = isCgpaMode ? plan.currentCgpa : plan.currentSgpa;
  const maxVal = isCgpaMode ? plan.maxPossibleCgpa : plan.maxPossibleSgpa;
  const projVal = isCgpaMode ? plan.projectedCgpa : plan.projectedSgpa;

  if (targetLabel) {
    targetLabel.textContent = `Desired ${metricLabel} (Max: ${maxVal.toFixed(2)})`;
  }

  if (plan.status === 'achieved') {
    banner.className = 'goal-summary-banner goal-status-ok';
    banner.innerHTML = `
      <div><strong>Goal Already Met!</strong> Current ${metricLabel} from inputted marks is <strong>${currentVal.toFixed(2)}</strong> (Target: ${target.toFixed(2)}).</div>
      <div class="goal-banner-meta">Max Possible: ${maxVal.toFixed(2)}</div>
    `;
  } else if (plan.status === 'unreachable') {
    const shortfall = Math.max(0.01, toDisplay2(target) - toDisplay2(maxVal)).toFixed(2);
    banner.className = 'goal-summary-banner goal-status-danger';
    banner.innerHTML = `
      <div><strong>Not Possible</strong> — Target ${metricLabel} <strong>${target.toFixed(2)}</strong> cannot be achieved with your already inputted marks. Max possible ${metricLabel} is <strong>${maxVal.toFixed(2)}</strong> (Current: ${currentVal.toFixed(2)}).</div>
      <div class="goal-banner-meta">Shortfall: ${shortfall} ${metricLabel}</div>
    `;
  } else {
    banner.className = 'goal-summary-banner goal-status-info';
    banner.innerHTML = `
      <div><strong>Achievable!</strong> Based on your already inputted marks, this plan reaches <strong>${projVal.toFixed(2)} ${metricLabel}</strong> (Current: ${currentVal.toFixed(2)} · Max Possible: ${maxVal.toFixed(2)}).</div>
      <div class="goal-banner-meta">Minimum effort required</div>
    `;
  }

  const semSummaryHtml = (isCgpaMode && plan.semBreakdowns)
    ? `<div class="goal-sem-chips">
        ${plan.semBreakdowns.map(sb => `
          <div class="goal-sem-chip">
            <span>${escapeHtml(sb.name)} (${sb.credits} Cr)</span>
            <strong>${sb.currentSgpa.toFixed(2)} → ${sb.targetSgpa.toFixed(2)} SGPA</strong>
          </div>
        `).join('')}
      </div>`
    : '';

  listEl.innerHTML = semSummaryHtml + plan.items.map(({ cap, targetTier, actionHtml }) => `
    <div class="goal-item-row">
      <div class="goal-item-main">
        <div class="goal-item-title">
          ${isCgpaMode ? `<span class="goal-sem-tag">${escapeHtml(cap.semName)}</span>` : ''}
          <span>${escapeHtml(cap.sub.name)}</span>
          <span class="credits-badge">${cap.credits} Cr</span>
        </div>
        <div class="goal-item-action">${actionHtml}</div>
      </div>
      <div class="goal-item-target-pill">
        <span class="goal-pill-label">Target</span>
        <strong>${targetTier.grade} (${targetTier.points})</strong>
      </div>
    </div>
  `).join('');
}

/* ==========================================================================
   Feature 3: Multi-Curriculum & Custom Subjects Manager (Sem 1–8)
   ========================================================================== */

function openCurriculumModal(preferredSemKey) {
  const modal = document.getElementById('curriculumModal');
  if (!modal) return;
  if (preferredSemKey && SEMESTER_DATA[preferredSemKey]) {
    state.editingCurriculumSem = preferredSemKey;
  } else if (!SEMESTER_DATA[state.editingCurriculumSem]) {
    state.editingCurriculumSem = state.activeTab;
  }
  renderCurriculumEditor();
  modal.removeAttribute('hidden');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeCurriculumModal() {
  const modal = document.getElementById('curriculumModal');
  if (modal) {
    modal.setAttribute('hidden', '');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
}

function renderCurriculumEditor() {
  const pillsWrap = document.getElementById('curriculumSemPills');
  const titleEl = document.getElementById('curriculumEditingTitle');
  const creditsEl = document.getElementById('curriculumEditingCredits');
  const listEl = document.getElementById('curriculumSubjectsList');
  const addSemBtn = document.getElementById('btnAddNextSem');
  const delSemBtn = document.getElementById('btnDeleteSelectedSem');
  if (!pillsWrap || !listEl) return;

  const keys = getSortedSemKeys();
  if (!SEMESTER_DATA[state.editingCurriculumSem]) {
    state.editingCurriculumSem = keys[0];
  }
  const activeKey = state.editingCurriculumSem;
  const activeSem = SEMESTER_DATA[activeKey];

  pillsWrap.innerHTML = keys.map(k => {
    const semNum = k.replace('sem', '');
    return `
      <button type="button" class="curriculum-sem-pill ${k === activeKey ? 'active' : ''}" data-edit-sem="${k}">
        Sem ${escapeHtml(semNum)}
      </button>
    `;
  }).join('');

  const nextNum = getNextAvailableSemNumber();
  if (addSemBtn) {
    addSemBtn.hidden = !nextNum;
    if (nextNum) addSemBtn.textContent = `+ Sem ${nextNum}`;
  }
  if (delSemBtn) {
    delSemBtn.hidden = (keys.length <= 1 || activeKey === 'sem1');
    delSemBtn.textContent = `Delete Sem ${activeKey.replace('sem', '')}`;
  }

  const totalCr = getSemesterTotalCredits(activeKey);
  if (titleEl) titleEl.textContent = `${activeSem.name} Subjects`;
  if (creditsEl) creditsEl.textContent = `${totalCr} Cr`;

  if (activeSem.subjects.length === 0) {
    listEl.innerHTML = '<div class="curriculum-empty-msg">No subjects yet. Add one below!</div>';
  } else {
    listEl.innerHTML = activeSem.subjects.map(sub => {
      const evalType = getSubjectEvalType(activeKey, sub);
      return `
        <div class="curriculum-subject-row" data-subject-id="${sub.id}">
          <input type="text" class="num-input cur-input-compact cur-edit-name" value="${escapeHtml(sub.name)}" aria-label="Subject Name">
          <input type="number" class="num-input cur-input-compact cur-edit-credits" value="${sub.credits}" min="0.5" max="20" step="0.5" aria-label="Credits">
          <select class="grade-select cur-input-compact cur-edit-mode" aria-label="Evaluation Mode">
            <option value="dropdown" ${evalType === 'dropdown' ? 'selected' : ''}>Letter Grade (O–F)</option>
            <option value="ca" ${evalType === 'ca' ? 'selected' : ''}>CA1–CA5 + Att</option>
            <option value="special" ${evalType === 'special' ? 'selected' : ''}>Integrated (70+30)</option>
          </select>
          <button type="button" class="cur-delete-btn" title="Remove Subject" aria-label="Remove Subject">✕</button>
        </div>
      `;
    }).join('');
  }

  const summaryEl = document.getElementById('curriculumActiveSummary');
  if (summaryEl) {
    const semParts = keys.map(k => `Sem ${k.replace('sem', '')} (${getSemesterTotalCredits(k)} Cr)`);
    const grandTotal = keys.reduce((s, k) => s + getSemesterTotalCredits(k), 0);
    summaryEl.innerHTML = `<strong>Active Curriculum (${grandTotal} Total Credits):</strong> ${semParts.join(' &middot; ')}`;
  }
}

function addIntegratedWorkToSemester(semKey) {
  if (!SEMESTER_DATA[semKey]) return null;
  const baseName = 'Integrated Work with a Partner Company';
  const existingNames = new Set(SEMESTER_DATA[semKey].subjects.map(s => s.name));
  const romanBySem = { sem1: 'I', sem2: 'II', sem3: 'I', sem4: 'II', sem5: 'III', sem6: 'IV', sem7: 'V', sem8: 'VI' };
  let candidate = `${baseName}-${romanBySem[semKey] || 'I'}`;
  let suffix = 2;
  while (existingNames.has(candidate)) {
    candidate = `${baseName} (${suffix++})`;
  }
  const newSub = {
    id: `${semKey}_sub_${Date.now()}`,
    name: candidate,
    credits: 8,
    isSpecial: true,
    evalType: 'special'
  };
  SEMESTER_DATA[semKey].subjects.push(newSub);
  syncCurriculumToUI();
  return newSub;
}

function addSemesterNumber(num) {
  const newKey = `sem${num}`;
  if (SEMESTER_DATA[newKey]) return newKey;
  if (DEFAULT_SEMESTER_DATA[newKey]) {
    SEMESTER_DATA[newKey] = cloneCurriculum(DEFAULT_SEMESTER_DATA[newKey]);
  } else {
    SEMESTER_DATA[newKey] = {
      name: `Semester ${num}`,
      totalCredits: 0,
      subjects: []
    };
  }
  if (!state[newKey]) state[newKey] = {};
  state.editingCurriculumSem = newKey;
  syncCurriculumToUI();
  return newKey;
}

function deleteCustomSemester(semKey) {
  const keys = getSortedSemKeys();
  if (keys.length <= 1 || !SEMESTER_DATA[semKey]) return;
  delete SEMESTER_DATA[semKey];
  delete state[semKey];
  try { localStorage.removeItem(`sgpa_${semKey}`); } catch (_) {}
  const remainingKeys = getSortedSemKeys();
  if (state.activeTab === semKey) state.activeTab = remainingKeys[0];
  state.editingCurriculumSem = remainingKeys[0];
  syncCurriculumToUI();
}

function encodeCurriculumCode(data = SEMESTER_DATA) {
  const keys = Object.keys(data).sort((a, b) => (parseInt(a.replace('sem', ''), 10) || 0) - (parseInt(b.replace('sem', ''), 10) || 0));
  const compact = keys.map(k => ({
    k,
    n: data[k].name || `Semester ${k.replace('sem', '')}`,
    s: (data[k].subjects || []).map(sub => {
      const ev = getSubjectEvalType(k, sub);
      const modeCode = ev === 'special' ? 'p' : (ev === 'ca' ? 'c' : 'd');
      return [sub.name, parseFloat(sub.credits) || 1, modeCode];
    })
  }));
  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  const b64 = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `SGPA-v1:${b64}`;
}

function buildCurriculumShareLink(data = SEMESTER_DATA, baseHref) {
  const code = encodeCurriculumCode(data);
  const href = baseHref || (typeof window !== 'undefined' ? window.location.href : 'http://localhost/');
  const url = new URL(href);
  url.searchParams.delete('curriculum');
  url.searchParams.set('c', code);
  return url.toString();
}

function extractCurriculumCodeFromInput(rawInput) {
  let trimmed = (rawInput || '').trim();
  if (!trimmed) return '';
  if (/^(https?|file):\/\//i.test(trimmed)) {
    try {
      const u = new URL(trimmed);
      const fromParam = u.searchParams.get('c') || u.searchParams.get('curriculum');
      if (fromParam) return fromParam.trim();
    } catch (_) {}
  } else if (trimmed.startsWith('?') || /^[a-z]+=/i.test(trimmed) || trimmed.includes('?c=') || trimmed.includes('&c=')) {
    try {
      const q = trimmed.includes('?') ? trimmed.slice(trimmed.indexOf('?')) : `?${trimmed}`;
      const sp = new URLSearchParams(q);
      const fromParam = sp.get('c') || sp.get('curriculum');
      if (fromParam) return fromParam.trim();
    } catch (_) {}
  }
  return trimmed;
}

function decodeCurriculumCode(rawCode) {
  const trimmed = extractCurriculumCodeFromInput(rawCode);
  if (!trimmed) throw new Error('Please paste a curriculum code or share link first.');

  let parsed;
  if (trimmed.startsWith('SGPA-v1:')) {
    const payload = trimmed.slice('SGPA-v1:'.length).trim();
    if (!payload) throw new Error('Curriculum code is empty.');
    let b64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    parsed = JSON.parse(json);
  } else if (trimmed.startsWith('[')) {
    parsed = JSON.parse(trimmed);
  } else {
    throw new Error('Invalid code format. Code must start with "SGPA-v1:".');
  }

  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error('Curriculum code contains no semesters.');
  }

  const nextCurriculum = {};
  const modeMap = { d: 'dropdown', c: 'ca', p: 'special', dropdown: 'dropdown', ca: 'ca', special: 'special' };

  parsed.forEach(item => {
    if (!item || typeof item.k !== 'string' || !/^sem[1-8]$/.test(item.k)) {
      throw new Error('Invalid semester key inside code.');
    }
    const semKey = item.k;
    const semNum = semKey.replace('sem', '');
    const semName = (typeof item.n === 'string' && item.n.trim()) ? item.n.trim() : `Semester ${semNum}`;
    if (!Array.isArray(item.s)) {
      throw new Error(`Invalid subjects list for ${semName}.`);
    }

    const subjects = item.s.map((entry, idx) => {
      if (!Array.isArray(entry) || typeof entry[0] !== 'string' || !entry[0].trim()) {
        throw new Error(`Invalid subject entry in ${semName}.`);
      }
      const name = entry[0].trim();
      const credits = parseFloat(entry[1]);
      if (isNaN(credits) || credits <= 0 || credits > 50) {
        throw new Error(`Invalid credits for "${name}".`);
      }
      const evalType = modeMap[entry[2]] || 'dropdown';
      return {
        id: `${semKey}_sub_${idx + 1}`,
        name,
        credits,
        isSpecial: evalType === 'special',
        evalType
      };
    });

    const totalCredits = subjects.reduce((acc, s) => acc + s.credits, 0);
    nextCurriculum[semKey] = {
      name: semName,
      totalCredits: Math.round(totalCredits * 100) / 100,
      subjects
    };
  });

  return nextCurriculum;
}

function applyCurriculumCode(rawCode) {
  const decoded = decodeCurriculumCode(rawCode);

  // Remove semesters not present in imported curriculum
  for (let n = 1; n <= 8; n++) {
    const k = `sem${n}`;
    if (!decoded[k]) {
      delete state[k];
      try { localStorage.removeItem(`sgpa_${k}`); } catch (_) {}
    } else if (!state[k]) {
      state[k] = {};
    }
  }

  // Keep compatible stored marks/grades for matching subject names
  Object.keys(decoded).forEach(k => {
    const validMap = new Map(decoded[k].subjects.map(s => [s.name, getSubjectEvalType(k, s)]));
    const curSemState = state[k] || {};
    Object.keys(curSemState).forEach(subName => {
      if (!validMap.has(subName)) {
        delete curSemState[subName];
      } else {
        const expectedType = validMap.get(subName);
        const val = curSemState[subName];
        if (expectedType === 'dropdown' && typeof val !== 'string') delete curSemState[subName];
        if (expectedType !== 'dropdown' && (typeof val !== 'object' || val === null)) delete curSemState[subName];
      }
    });
  });

  SEMESTER_DATA = decoded;
  const keys = getSortedSemKeys();
  if (!SEMESTER_DATA[state.activeTab]) state.activeTab = keys[0];
  state.editingCurriculumSem = state.activeTab;
  syncCurriculumToUI();
  return keys.length;
}

function syncCurriculumToUI() {
  getSortedSemKeys().forEach(k => getSemesterTotalCredits(k));
  renderTabs();
  renderAllPanels();
  switchTab(state.activeTab);
  renderCurriculumEditor();
}

/* ==========================================================================
   Feature 1: PDF / Official Transcript Export
   ========================================================================== */

function getQualitativeClass(cgpa) {
  if (cgpa === null) return 'In Progress / Incomplete';
  if (cgpa >= 9.0) return 'First Class with Distinction (Outstanding)';
  if (cgpa >= 7.5) return 'First Class with Distinction';
  if (cgpa >= 6.0) return 'First Class';
  if (cgpa >= 5.0) return 'Second Class';
  return 'Pass Class';
}

function openTranscriptModal() {
  const modal = document.getElementById('transcriptModal');
  if (!modal) return;

  const nameInp = document.getElementById('transcriptStudentName');
  const rollInp = document.getElementById('transcriptRollNo');
  const progInp = document.getElementById('transcriptProgram');
  if (nameInp) nameInp.value = state.studentProfile.name || '';
  if (rollInp) rollInp.value = state.studentProfile.rollNo || '';
  if (progInp) progInp.value = state.studentProfile.program || '';

  renderTranscriptSheet();
  modal.removeAttribute('hidden');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeTranscriptModal() {
  const modal = document.getElementById('transcriptModal');
  if (modal) {
    modal.setAttribute('hidden', '');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
}

function renderTranscriptSheet() {
  const sheet = document.getElementById('transcriptPrintableArea');
  if (!sheet) return;

  const keys = getSortedSemKeys();
  const todayStr = new Date().toLocaleDateString('en-IN', {
    year: 'numeric', month: 'short', day: 'numeric'
  });

  const stuName = state.studentProfile.name.trim() || 'Student Name (Optional)';
  const stuRoll = state.studentProfile.rollNo.trim() || 'Not Specified';
  const stuProg = state.studentProfile.program.trim() || 'B.Tech Computer Science & Engineering';

  let allWeighted = 0;
  let allCredits = 0;
  let hasAnyAll = false;
  let sem1And2Weighted = 0;
  let sem1And2Credits = 0;
  let hasAny1Or2 = false;

  const semBlocksHtml = keys.map(semKey => {
    const sem = SEMESTER_DATA[semKey];
    const m = computeSemesterMetrics(semKey);
    allCredits += m.totalCredits;
    allWeighted += m.weighted;
    if (m.hasAny) hasAnyAll = true;

    if (semKey === 'sem1' || semKey === 'sem2') {
      sem1And2Credits += m.totalCredits;
      sem1And2Weighted += m.weighted;
      if (m.hasAny) hasAny1Or2 = true;
    }

    const rowsHtml = sem.subjects.map((sub, idx) => {
      const ev = evaluateSubject(semKey, sub);
      const cr = parseFloat(sub.credits) || 0;
      const scoreCell = ev.evalType === 'dropdown'
        ? (ev.hasInput ? 'Direct Grade' : 'Pending')
        : (ev.hasInput ? `${ev.score} / 100` : 'Pending');
      const gradeCell = ev.gradeResult ? ev.gradeResult.grade : '-';
      const ptsCell = ev.gradeResult ? ev.gradeResult.points : '-';
      const crPtsCell = ev.gradeResult ? (cr * ev.gradeResult.points).toFixed(0) : '-';

      return `
        <tr>
          <td>${idx + 1}</td>
          <td class="tx-left">${escapeHtml(sub.name)}</td>
          <td>${cr}</td>
          <td>${scoreCell}</td>
          <td><strong>${gradeCell}</strong></td>
          <td>${ptsCell}</td>
          <td>${crPtsCell}</td>
        </tr>
      `;
    }).join('');

    return `
      <div class="tx-sem-block">
        <div class="tx-sem-head">
          <span>${escapeHtml(sem.name)}</span>
          <span>Total Credits: ${m.totalCredits} &nbsp;|&nbsp; SGPA: <strong>${m.sgpa !== null ? m.sgpa.toFixed(2) : '-'}</strong></span>
        </div>
        <table class="tx-table">
          <thead>
            <tr>
              <th>#</th>
              <th class="tx-left">Course / Subject</th>
              <th>Credits</th>
              <th>Marks</th>
              <th>Grade</th>
              <th>Points</th>
              <th>Credit Pts</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml || '<tr><td colspan="7">No subjects listed</td></tr>'}
          </tbody>
        </table>
      </div>
    `;
  }).join('');

  const sem1And2Cgpa = (hasAny1Or2 && sem1And2Credits > 0) ? (sem1And2Weighted / sem1And2Credits) : null;
  const cumulativeCgpa = (hasAnyAll && allCredits > 0) ? (allWeighted / allCredits) : null;

  sheet.innerHTML = `
    <div class="tx-header">
      <div>
        <h2 class="tx-title">UNOFFICIAL GRADE SHEET</h2>
        <p class="tx-sub">Approximate SGPA & CGPA Marks Calculation (Personal Estimate)</p>
      </div>
      <div class="tx-date">Generated: ${todayStr}</div>
    </div>

    <div class="tx-disclaimer">
      <strong>Terms &amp; Disclaimer:</strong> This is an approximate SGPA / CGPA marks calculation generated solely from user-entered values for personal reference. This document is <strong>not an official transcript</strong> and is <strong>not valid for official university, verification, or institutional purposes</strong>.
    </div>

    <div class="tx-student-box">
      <div><span class="tx-meta-k">Student Name:</span> <strong>${escapeHtml(stuName)}</strong></div>
      <div><span class="tx-meta-k">Roll / ID No:</span> <strong>${escapeHtml(stuRoll)}</strong></div>
      <div><span class="tx-meta-k">Program:</span> <strong>${escapeHtml(stuProg)}</strong></div>
      <div><span class="tx-meta-k">Total Credits:</span> <strong>${allCredits}</strong></div>
    </div>

    ${semBlocksHtml}

    <div class="tx-summary-footer">
      <div class="tx-summary-card">
        <span class="tx-meta-k">${SEMESTER_DATA.sem1 && SEMESTER_DATA.sem2 ? 'Sem 1 & 2 CGPA' : SEMESTER_DATA.sem1 ? 'Sem 1 CGPA' : SEMESTER_DATA.sem2 ? 'Sem 2 CGPA' : 'Base CGPA'} (${sem1And2Credits} Cr)</span>
        <strong class="tx-cgpa-big">${(SEMESTER_DATA.sem1 || SEMESTER_DATA.sem2 ? (sem1And2Cgpa !== null ? sem1And2Cgpa.toFixed(2) : '0.00') : (cumulativeCgpa !== null ? cumulativeCgpa.toFixed(2) : '0.00'))} / 10</strong>
      </div>
      <div class="tx-summary-card tx-summary-highlight">
        <span class="tx-meta-k">Cumulative Overall CGPA (${allCredits} Cr)</span>
        <strong class="tx-cgpa-big">${cumulativeCgpa !== null ? cumulativeCgpa.toFixed(2) : '0.00'} / 10</strong>
      </div>
      <div class="tx-summary-card">
        <span class="tx-meta-k">Classification</span>
        <strong>${getQualitativeClass(cumulativeCgpa)}</strong>
      </div>
    </div>
  `;
}

/* ==========================================================================
   Event Listeners & Lifecycle
   ========================================================================== */

function setupEventListeners() {
  document.addEventListener('change', (e) => {
    if (e.target.matches('.grade-select[data-sem][data-subject-id]')) {
      const select = e.target;
      const semKey = select.dataset.sem;
      const subId = select.dataset.subjectId;
      const sub = findSubjectById(semKey, subId);
      if (!sub) return;
      const grade = select.value;

      if (!state[semKey]) state[semKey] = {};
      state[semKey][sub.name] = grade;

      const badge = document.getElementById(`badge_${subId}`);
      if (badge) badge.textContent = grade || '-';

      recalculateAll();
    }

    if (e.target.matches('.sem3-input')) {
      const input = e.target;
      const min = input.min !== '' ? parseFloat(input.min) : null;
      const max = input.max !== '' ? parseFloat(input.max) : null;
      if (input.value !== '' && !isNaN(parseFloat(input.value))) {
        let val = parseFloat(input.value);
        if (min !== null && val < min) val = min;
        if (max !== null && val > max) val = max;
        if (parseFloat(input.value) !== val) {
          input.value = val;
          const semKey = input.dataset.sem;
          const subId = input.dataset.subjectId;
          const sub = findSubjectById(semKey, subId);
          if (sub) {
            if (!state[semKey][sub.name] || typeof state[semKey][sub.name] !== 'object') {
              state[semKey][sub.name] = {};
            }
            state[semKey][sub.name][input.dataset.field] = val.toString();
            input.dispatchEvent(new Event('input', { bubbles: true }));
          }
        }
      }
    }

    // Curriculum editor inline edits
    if (e.target.matches('.cur-edit-name, .cur-edit-credits, .cur-edit-mode')) {
      const row = e.target.closest('.curriculum-subject-row');
      if (!row) return;
      const subId = row.dataset.subjectId;
      const semKey = state.editingCurriculumSem;
      const sub = findSubjectById(semKey, subId);
      if (!sub) return;

      if (e.target.matches('.cur-edit-name')) {
        const newName = e.target.value.trim();
        if (newName && newName !== sub.name) {
          const oldName = sub.name;
          if (state[semKey] && state[semKey][oldName] !== undefined) {
            state[semKey][newName] = state[semKey][oldName];
            delete state[semKey][oldName];
          }
          sub.name = newName;
        }
      } else if (e.target.matches('.cur-edit-credits')) {
        const cr = parseFloat(e.target.value);
        if (!isNaN(cr) && cr > 0) {
          sub.credits = cr;
        }
      } else if (e.target.matches('.cur-edit-mode')) {
        sub.evalType = e.target.value;
        sub.isSpecial = (e.target.value === 'special');
        // Clear incompatible stored structure if switching mode
        if (state[semKey] && state[semKey][sub.name] !== undefined) {
          delete state[semKey][sub.name];
        }
      }

      syncCurriculumToUI();
    }

    if (e.target.id === 'goalSemSelect') {
      setGoalInputToMaxForScope(e.target.value);
      renderGoalPlan();
    }
  });

  document.addEventListener('input', (e) => {
    if (e.target.matches('.sem3-input')) {
      const input = e.target;
      const semKey = input.dataset.sem;
      const subId = input.dataset.subjectId;
      const field = input.dataset.field;
      const sub = findSubjectById(semKey, subId);
      if (!sub) return;

      if (!state[semKey]) state[semKey] = {};
      if (!state[semKey][sub.name] || typeof state[semKey][sub.name] !== 'object') {
        state[semKey][sub.name] = {};
      }
      state[semKey][sub.name][field] = input.value;

      const scoreEl = document.getElementById(`score_${subId}`);
      const badgeEl = document.getElementById(`gradeBadge_${subId}`);
      const sState = state[semKey][sub.name];
      const evalType = getSubjectEvalType(semKey, sub);

      if (evalType === 'special') {
        const calc = calculateSpecialSem3Score(
          sState.slots_present, sState.slots_counted,
          sState.days_present, sState.days_counted,
          sState.viva1, sState.viva2, sState.viva3,
          sState.uni_viva
        );
        const metaKalviumEl = document.getElementById(`meta_kalvium_${subId}`);
        const metaUniEl = document.getElementById(`meta_uni_${subId}`);

        if (calc) {
          const gradeResult = scoreToGrade(calc.score);
          if (scoreEl) scoreEl.textContent = `${calc.score}/100`;
          if (badgeEl) badgeEl.textContent = `${gradeResult.grade} (${gradeResult.points} pts)`;
          if (metaKalviumEl) metaKalviumEl.textContent = `Kalvium: ${calc.kalvium70.toFixed(1)} / 70`;
          if (metaUniEl) metaUniEl.textContent = `Uni: ${calc.uniVivaScore.toFixed(0)} / 30`;
        } else {
          if (scoreEl) scoreEl.textContent = '-';
          if (badgeEl) badgeEl.textContent = '-';
          if (metaKalviumEl) metaKalviumEl.textContent = 'Kalvium: - / 70';
          if (metaUniEl) metaUniEl.textContent = 'Uni: - / 30';
        }
      } else {
        const calc = calculateStandardSem3Score(sState.ca1, sState.ca2, sState.ca3, sState.ca4, sState.ca5, sState.att);
        if (calc) {
          const gradeResult = scoreToGrade(calc.score);
          if (scoreEl) scoreEl.textContent = `${calc.score}/100`;
          if (badgeEl) badgeEl.textContent = `${gradeResult.grade} (${gradeResult.points} pts)`;
        } else {
          if (scoreEl) scoreEl.textContent = '-';
          if (badgeEl) badgeEl.textContent = '-';
        }
      }

      recalculateAll();
    }

    if (e.target.id === 'goalTargetInput') {
      renderGoalPlan();
    }

    if (e.target.matches('#transcriptStudentName, #transcriptRollNo, #transcriptProgram')) {
      const nameInp = document.getElementById('transcriptStudentName');
      const rollInp = document.getElementById('transcriptRollNo');
      const progInp = document.getElementById('transcriptProgram');
      state.studentProfile = {
        name: nameInp ? nameInp.value : '',
        rollNo: rollInp ? rollInp.value : '',
        program: progInp ? progInp.value : ''
      };
      saveToLocalStorage();
      renderTranscriptSheet();
    }
  });

  document.addEventListener('submit', (e) => {
    if (e.target.id === 'addCustomSubjectForm') {
      e.preventDefault();
      const nameInp = document.getElementById('newSubjectName');
      const crInp = document.getElementById('newSubjectCredits');
      const modeSel = document.getElementById('newSubjectMode');

      const name = nameInp ? nameInp.value.trim() : '';
      const credits = crInp ? parseFloat(crInp.value) : 3;
      const evalType = modeSel ? modeSel.value : 'dropdown';

      if (!name || isNaN(credits) || credits <= 0) return;

      const semKey = state.editingCurriculumSem;
      if (!SEMESTER_DATA[semKey]) return;

      SEMESTER_DATA[semKey].subjects.push({
        id: `${semKey}_sub_${Date.now()}`,
        name,
        credits,
        isSpecial: (evalType === 'special'),
        evalType
      });

      if (nameInp) nameInp.value = '';
      if (crInp) crInp.value = '3';
      syncCurriculumToUI();
    }
  });

  document.addEventListener('click', (e) => {
    // Tab click
    const tabBtn = e.target.closest('.tab-btn');
    if (tabBtn && tabBtn.dataset.tab) {
      switchTab(tabBtn.dataset.tab);
      return;
    }

    // Quick Add Semester button (+ Sem 4..8)
    if (e.target.closest('#btnQuickAddSem')) {
      const nextNum = getNextAvailableSemNumber();
      if (nextNum) {
        const key = addSemesterNumber(nextNum);
        switchTab(key);
        openCurriculumModal(key);
      }
      return;
    }

    // Inline open curriculum from semester quick bar or empty panel
    const inlineCurBtn = e.target.closest('.btn-open-curriculum-inline');
    if (inlineCurBtn) {
      openCurriculumModal(inlineCurBtn.dataset.sem);
      return;
    }

    // Inline add Integrated Work (70+30) directly from semester quick bar
    const inlineAddIntBtn = e.target.closest('.btn-inline-add-integrated');
    if (inlineAddIntBtn) {
      addIntegratedWorkToSemester(inlineAddIntBtn.dataset.sem);
      return;
    }

    // Inline delete semester (2-click safe confirm)
    const inlineDelSemBtn = e.target.closest('.btn-inline-delete-sem');
    if (inlineDelSemBtn) {
      const targetSem = inlineDelSemBtn.dataset.sem;
      if (inlineDelSemBtn.dataset.confirming === 'true') {
        deleteCustomSemester(targetSem);
      } else {
        inlineDelSemBtn.dataset.confirming = 'true';
        const semName = SEMESTER_DATA[targetSem]?.name || targetSem;
        inlineDelSemBtn.textContent = `Confirm Delete ${semName}?`;
        inlineDelSemBtn.classList.add('is-confirming');
        setTimeout(() => {
          if (inlineDelSemBtn.isConnected) {
            inlineDelSemBtn.dataset.confirming = 'false';
            inlineDelSemBtn.textContent = `Delete ${semName}`;
            inlineDelSemBtn.classList.remove('is-confirming');
          }
        }, 4000);
      }
      return;
    }

    // Open / Close Guidelines Modal
    if (e.target.closest('.btn-open-guidelines')) {
      e.preventDefault();
      openGuidelinesModal();
      return;
    }
    if (e.target.closest('#closeModalBtn, #modalGotItBtn') || e.target.id === 'guidelinesModal') {
      e.preventDefault();
      closeGuidelinesModal();
      return;
    }

    // Open / Close Goal Modal
    if (e.target.closest('#btnOpenGoalModal')) {
      e.preventDefault();
      openGoalModal();
      return;
    }
    if (e.target.closest('#closeGoalModalBtn, #goalDoneBtn') || e.target.id === 'goalModal') {
      e.preventDefault();
      closeGoalModal();
      return;
    }

    // Open / Close Curriculum Modal
    if (e.target.closest('#btnOpenCurriculumModal')) {
      e.preventDefault();
      openCurriculumModal(state.activeTab);
      return;
    }
    if (e.target.closest('#closeCurriculumModalBtn, #curriculumDoneBtn') || e.target.id === 'curriculumModal') {
      e.preventDefault();
      closeCurriculumModal();
      return;
    }

    const editSemPill = e.target.closest('.curriculum-sem-pill');
    if (editSemPill) {
      state.editingCurriculumSem = editSemPill.dataset.editSem;
      renderCurriculumEditor();
      return;
    }

    if (e.target.closest('#btnAddNextSem')) {
      const nextNum = getNextAvailableSemNumber();
      if (nextNum) {
        addSemesterNumber(nextNum);
      }
      return;
    }

    if (e.target.closest('#btnDeleteSelectedSem')) {
      deleteCustomSemester(state.editingCurriculumSem);
      return;
    }

    if (e.target.closest('#btnQuickAddIntegrated')) {
      addIntegratedWorkToSemester(state.editingCurriculumSem);
      return;
    }

    const curDelBtn = e.target.closest('.cur-delete-btn');
    if (curDelBtn) {
      const row = curDelBtn.closest('.curriculum-subject-row');
      if (!row) return;
      const subId = row.dataset.subjectId;
      const semKey = state.editingCurriculumSem;
      const sub = findSubjectById(semKey, subId);
      if (sub) {
        SEMESTER_DATA[semKey].subjects = SEMESTER_DATA[semKey].subjects.filter(s => s.id !== subId);
        if (state[semKey]) delete state[semKey][sub.name];
        syncCurriculumToUI();
      }
      return;
    }

    if (e.target.closest('#btnResetCurriculum')) {
      SEMESTER_DATA = cloneCurriculum(DEFAULT_SEMESTER_DATA);
      for (let n = 4; n <= 8; n++) {
        delete state[`sem${n}`];
        try { localStorage.removeItem(`sgpa_sem${n}`); } catch (_) {}
      }
      if (!SEMESTER_DATA[state.activeTab]) state.activeTab = 'sem3';
      state.editingCurriculumSem = state.activeTab;
      syncCurriculumToUI();
      return;
    }

    if (e.target.closest('#btnShareCurriculumLink')) {
      e.preventDefault();
      const btn = document.getElementById('btnShareCurriculumLink');
      try {
        const shareUrl = buildCurriculumShareLink(SEMESTER_DATA);
        copyTextToClipboard(shareUrl, btn);
        showSharedLinkBanner('Shareable curriculum link copied!');
      } catch (err) {
        console.error('Failed to build share link:', err);
      }
      return;
    }

    // Open / Close Transcript Modal & Print PDF
    if (e.target.closest('#btnOpenTranscriptModal')) {
      e.preventDefault();
      openTranscriptModal();
      return;
    }
    if (e.target.closest('#closeTranscriptModalBtn, #transcriptCloseBtn') || e.target.id === 'transcriptModal') {
      e.preventDefault();
      closeTranscriptModal();
      return;
    }
    if (e.target.closest('#btnPrintTranscript')) {
      e.preventDefault();
      renderTranscriptSheet();
      window.print();
      return;
    }

    // Toggle Compact Mode for Integrated Subject
    if (e.target.closest('#btnToggleCompact')) {
      e.preventDefault();
      toggleIntegratedCompact();
      return;
    }

    // Copy Filter Buttons
    const copyBtn = e.target.closest('.copy-query-pill, #copyFilterBtn');
    if (copyBtn) {
      e.preventDefault();
      const query = copyBtn.dataset.query || FILTER_QUERY;
      copyTextToClipboard(query, copyBtn);
      return;
    }

    const codeChip = e.target.closest('.tooltip-filter-chip, .inline-filter-code, .modal-filter-code');
    if (codeChip) {
      const text = codeChip.textContent.trim();
      const associatedBtn = codeChip.closest('.pg-filter-box, .modal-code-wrap')?.querySelector('button');
      copyTextToClipboard(text, associatedBtn);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeGuidelinesModal();
      closeGoalModal();
      closeCurriculumModal();
      closeTranscriptModal();
    }
  });
}

function toggleIntegratedCompact() {
  state.integratedCompact = !state.integratedCompact;
  saveToLocalStorage();
  const card = document.querySelector('.subject-card.special-card');
  const guidelinesCard = document.getElementById('guidelinesCard');
  const btn = document.getElementById('btnToggleCompact');
  if (card) card.classList.toggle('is-compact', state.integratedCompact);
  if (guidelinesCard) guidelinesCard.classList.toggle('is-compact', state.integratedCompact);
  if (btn) {
    btn.setAttribute('title', state.integratedCompact ? 'Expand to standard view' : 'Make integrated more compact');
    btn.innerHTML = `
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        ${state.integratedCompact
          ? '<polyline points="6 9 12 15 18 9"></polyline>'
          : '<polyline points="18 15 12 9 6 15"></polyline>'}
      </svg>
      <span id="compactBtnText">${state.integratedCompact ? 'Expand' : 'Compact'}</span>
    `;
  }
}

function openGuidelinesModal() {
  const modal = document.getElementById('guidelinesModal');
  if (modal) {
    modal.removeAttribute('hidden');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
}

function closeGuidelinesModal() {
  const modal = document.getElementById('guidelinesModal');
  if (modal) {
    modal.setAttribute('hidden', '');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
}

function copyTextToClipboard(text, triggerBtn) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(showSuccess).catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }

  function fallbackCopy(str) {
    const ta = document.createElement('textarea');
    ta.value = str;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showSuccess();
    } catch (err) {
      console.error('Copy failed', err);
    }
    document.body.removeChild(ta);
  }

  function showSuccess() {
    if (!triggerBtn) return;
    const originalHtml = triggerBtn.innerHTML;
    triggerBtn.classList.add('copied');
    triggerBtn.innerHTML = `
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
      <span>Copied!</span>
    `;
    setTimeout(() => {
      triggerBtn.classList.remove('copied');
      triggerBtn.innerHTML = originalHtml;
    }, 2000);
  }
}

function showSharedLinkBanner(message) {
  if (typeof document === 'undefined' || !document.createElement || !document.body || !document.body.appendChild) return;
  const existing = document.getElementById('sharedCurriculumToast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.id = 'sharedCurriculumToast';
  toast.className = 'shared-toast-banner';
  toast.innerHTML = `<span>${escapeHtml(message)}</span>`;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('is-fading');
    setTimeout(() => toast.remove(), 350);
  }, 4200);
}

function applySharedCurriculumFromUrl() {
  if (typeof window === 'undefined' || !window.location || !window.location.search) return false;
  try {
    const params = new URLSearchParams(window.location.search);
    const sharedParam = params.get('c') || params.get('curriculum');
    if (!sharedParam) return false;
    const count = applyCurriculumCode(sharedParam);
    if (window.history && window.history.replaceState) {
      const cleanUrl = new URL(window.location.href);
      cleanUrl.searchParams.delete('c');
      cleanUrl.searchParams.delete('curriculum');
      window.history.replaceState({}, document.title, cleanUrl.toString());
    }
    showSharedLinkBanner(`Shared curriculum loaded (${count} semester${count === 1 ? '' : 's'})!`);
    return true;
  } catch (err) {
    console.error('Failed to load shared curriculum from URL:', err);
    return false;
  }
}

function init() {
  loadFromLocalStorage();
  renderTabs();
  renderAllPanels();
  setupEventListeners();

  applySharedCurriculumFromUrl();
  switchTab(state.activeTab || 'sem3');
  recalculateAll();
}

document.addEventListener('DOMContentLoaded', init);
