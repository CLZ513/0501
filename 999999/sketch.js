const { createApp, ref, reactive, computed, onMounted, onBeforeUnmount } = Vue;

createApp({
  setup() {
    const activeView = ref('lottery');
    const lotteryInput = ref('Renee\nDavid\nCindy\nrobert\nJohn\nMary\nTom\nLucy');
    const lotteryCandidates = ref([]);
    const lotteryDisplay = ref('輸入名單後再開始抽籤');
    const lotteryWinner = ref('9 Minute Timer - Ultimate Relaxation Music_mp3.mp3');
    const lotteryRunning = ref(false);
    const excludeWinner = ref(false);
    const excludedNames = ref([]);
    let lotteryTimer = null;

    const teams = ref([
      { id: 1, name: '第一組', score: 0 },
      { id: 2, name: '第二組', score: 0 },
    ]);
    const newTeamName = ref('');

    const timerSeconds = ref(300);
    const initialTimerSeconds = ref(300);
    const timerRunning = ref(false);
    let timerInterval = null;
    const audioUrl = ref('9 Minute Timer - Ultimate Relaxation Music_mp3.mp3');
    const bgmPlaying = ref(false);
    const bgm = ref(null);

    const toggleBgm = () => {
      if (!bgm.value) return;
      if (bgmPlaying.value) {
        bgm.value.pause();
        bgmPlaying.value = false;
      } else {
        bgm.value.play().catch(() => {});
        bgmPlaying.value = true;
      }
    };

    const quizQuestions = ref([
      {
        question: 'Vue 是哪一種前端框架？',
        type: 'single',
        options: [
          { value: 'a', label: '資料庫框架' },
          { value: 'b', label: '前端框架' },
          { value: 'c', label: '後端框架' }
        ],
        answer: 'b'
      },
      {
        question: '以下哪些可以用於 Vue 的響應式資料？',
        type: 'multiple',
        options: [
          { value: 'a', label: 'ref' },
          { value: 'b', label: 'reactive' },
          { value: 'c', label: 'alert' }
        ],
        answer: ['a', 'b']
      },
      {
        question: 'Vue 中的 `v-for` 可用於列表渲染。',
        type: 'tf',
        options: [
          { value: 'true', label: '是' },
          { value: 'false', label: '否' }
        ],
        answer: 'true'
      },
      {
        question: '`v-model` 在 Vue 中通常用於哪種綁定？',
        type: 'single',
        options: [
          { value: 'a', label: '事件綁定' },
          { value: 'b', label: '雙向資料綁定' },
          { value: 'c', label: '樣式綁定' }
        ],
        answer: 'b'
      },
      {
        question: '下列哪一項不是 Vue 的生命週期鉤子？',
        type: 'single',
        options: [
          { value: 'a', label: 'mounted' },
          { value: 'b', label: 'rendered' },
          { value: 'c', label: 'beforeUnmount' }
        ],
        answer: 'b'
      },
      {
        question: '以下哪些是 Vue 3 常用的 Composition API？',
        type: 'multiple',
        options: [
          { value: 'a', label: 'ref' },
          { value: 'b', label: 'useState' },
          { value: 'c', label: 'reactive' }
        ],
        answer: ['a', 'c']
      },
      {
        question: '`computed` 屬性通常用於何種情境？',
        type: 'tf',
        options: [
          { value: 'true', label: '當你要計算並緩存值時' },
          { value: 'false', label: '當你要直接修改 DOM 時' }
        ],
        answer: 'true'
      },
      {
        question: '`v-if` 與 `v-show` 的差異主要在於：',
        type: 'single',
        options: [
          { value: 'a', label: 'v-if 會渲染元素，v-show 不會' },
          { value: 'b', label: 'v-show 會切換 display，v-if 會新增/移除元素' },
          { value: 'c', label: '兩者效果相同' }
        ],
        answer: 'b'
      },
      {
        question: '在 Vue 中，`watch` 可以用來監聽資料變化。',
        type: 'tf',
        options: [
          { value: 'true', label: '是' },
          { value: 'false', label: '否' }
        ],
        answer: 'true'
      },
      {
        question: '要讓同一個按鈕觸發不同畫面切換，通常會使用哪個 Vue 指令？',
        type: 'single',
        options: [
          { value: 'a', label: 'v-for' },
          { value: 'b', label: 'v-bind' },
          { value: 'c', label: '@click' }
        ],
        answer: 'c'
      }
    ]);
    const userAnswers = reactive([]);
    const submitted = ref(false);
    const quizScore = ref(0);

    const sortedTeams = computed(() => {
      return [...teams.value].sort((a, b) => b.score - a.score);
    });

    const formattedTime = computed(() => {
      const minutes = Math.floor(timerSeconds.value / 60).toString().padStart(2, '0');
      const seconds = (timerSeconds.value % 60).toString().padStart(2, '0');
      return `${minutes}:${seconds}`;
    });

    const loadLotteryList = () => {
      const lines = lotteryInput.value
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line);

      lotteryCandidates.value = excludeWinner.value
        ? lines.filter((name) => !excludedNames.value.includes(name))
        : lines;
      lotteryDisplay.value = lotteryCandidates.value.length
        ? '準備好抽籤了！'
        : '請輸入至少一個有效名單。';
      lotteryWinner.value = '';
    };

    const startLottery = () => {
      if (!lotteryCandidates.value.length) return;
      lotteryRunning.value = true;
      lotteryDisplay.value = '抽籤中...';
      lotteryTimer = setInterval(() => {
        const randomIndex = Math.floor(Math.random() * lotteryCandidates.value.length);
        lotteryDisplay.value = lotteryCandidates.value[randomIndex];
      }, 100);
    };

    const stopLottery = () => {
      if (!lotteryRunning.value) return;
      clearInterval(lotteryTimer);
      lotteryRunning.value = false;
      lotteryWinner.value = lotteryDisplay.value;
      if (excludeWinner.value && lotteryWinner.value) {
        excludedNames.value.push(lotteryWinner.value);
        lotteryCandidates.value = lotteryCandidates.value.filter((name) => name !== lotteryWinner.value);
      }
      saveLotteryState();
    };

    const addTeam = () => {
      const name = newTeamName.value.trim();
      if (!name) return;
      teams.value.push({ id: Date.now(), name, score: 0 });
      newTeamName.value = '';
      saveTeams();
    };

    const changeScore = (team, delta) => {
      team.score += delta;
      saveTeams();
    };

    const removeTeam = (id) => {
      teams.value = teams.value.filter((item) => item.id !== id);
      saveTeams();
    };

    const resetScores = () => {
      teams.value.forEach((team) => (team.score = 0));
      saveTeams();
    };

    const setTimer = (seconds) => {
      if (timerInterval) {
        clearInterval(timerInterval);
        timerRunning.value = false;
      }
      timerSeconds.value = seconds;
      initialTimerSeconds.value = seconds;
      saveTimerState();
    };

    const startTimer = () => {
      if (timerRunning.value || timerSeconds.value <= 0) return;
      timerRunning.value = true;
      timerInterval = setInterval(() => {
        if (timerSeconds.value > 0) {
          timerSeconds.value -= 1;
        } else {
          clearInterval(timerInterval);
          timerRunning.value = false;
        }
      }, 1000);
    };

    const pauseTimer = () => {
      clearInterval(timerInterval);
      timerRunning.value = false;
    };

    const resetTimer = () => {
      clearInterval(timerInterval);
      timerRunning.value = false;
      timerSeconds.value = initialTimerSeconds.value;
      saveTimerState();
    };

    const isOptionChecked = (index, value) => {
      const answer = userAnswers[index];
      return Array.isArray(answer) ? answer.includes(value) : answer === value;
    };

    const toggleMultipleAnswer = (index, value) => {
      const current = userAnswers[index];
      if (!Array.isArray(current)) return;
      const exists = current.includes(value);
      if (exists) {
        userAnswers[index] = current.filter((item) => item !== value);
      } else {
        userAnswers[index] = [...current, value];
      }
    };

    const submitQuiz = () => {
      quizScore.value = quizQuestions.value.reduce((score, item, index) => {
        const answer = userAnswers[index];
        const correct = item.type === 'multiple'
          ? Array.isArray(answer) && answer.length === item.answer.length && item.answer.every((value) => answer.includes(value))
          : answer === item.answer;
        return score + (correct ? 1 : 0);
      }, 0);
      submitted.value = true;
    };

    const isCorrect = (index) => {
      const item = quizQuestions.value[index];
      const answer = userAnswers[index];
      if (item.type === 'multiple') {
        return Array.isArray(answer) && answer.length === item.answer.length && item.answer.every((value) => answer.includes(value));
      }
      return answer === item.answer;
    };

    const correctAnswerText = (item) => {
      return Array.isArray(item.answer)
        ? item.answer.join('、')
        : item.answer;
    };

    const saveTeams = () => {
      localStorage.setItem('interactive-teams', JSON.stringify(teams.value));
    };

    const saveTimerState = () => {
      localStorage.setItem('interactive-timer', JSON.stringify({ seconds: timerSeconds.value, initial: initialTimerSeconds.value }));
    };

    const saveLotteryState = () => {
      localStorage.setItem('interactive-lottery-excluded', JSON.stringify(excludedNames.value));
    };

    const restoreState = () => {
      const savedTeams = localStorage.getItem('interactive-teams');
      if (savedTeams) {
        try {
          teams.value = JSON.parse(savedTeams);
        } catch (e) {
          teams.value = teams.value;
        }
      }
      const savedTimer = localStorage.getItem('interactive-timer');
      if (savedTimer) {
        try {
          const data = JSON.parse(savedTimer);
          timerSeconds.value = data.seconds ?? timerSeconds.value;
          initialTimerSeconds.value = data.initial ?? initialTimerSeconds.value;
        } catch (e) {}
      }
      const savedExcluded = localStorage.getItem('interactive-lottery-excluded');
      if (savedExcluded) {
        try {
          excludedNames.value = JSON.parse(savedExcluded);
        } catch (e) {
          excludedNames.value = [];
        }
      }
    };

    const initializeQuizAnswers = () => {
      quizQuestions.value.forEach((item, index) => {
        userAnswers[index] = item.type === 'multiple' ? [] : '';
      });
    };

    onMounted(() => {
      restoreState();
      initializeQuizAnswers();
      loadLotteryList();
      bgm.value = document.getElementById('bgm');
      if (bgm.value) {
        bgm.value.loop = true;
      }
    });

    onBeforeUnmount(() => {
      clearInterval(lotteryTimer);
      clearInterval(timerInterval);
    });

    return {
      activeView,
      lotteryInput,
      lotteryCandidates,
      lotteryDisplay,
      lotteryWinner,
      lotteryRunning,
      excludeWinner,
      teams,
      newTeamName,
      sortedTeams,
      changeScore,
      addTeam,
      removeTeam,
      resetScores,
      loadLotteryList,
      startLottery,
      stopLottery,
      timerSeconds,
      formattedTime,
      timerRunning,
      setTimer,
      startTimer,
      pauseTimer,
      resetTimer,
      quizQuestions,
      audioUrl,
      userAnswers,
      submitted,
      quizScore,
      submitQuiz,
      isOptionChecked,
      toggleMultipleAnswer,
      bgmPlaying,
      toggleBgm,
      isCorrect,
      correctAnswerText
    };
  }
}).mount('#app');
