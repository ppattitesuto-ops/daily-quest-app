'use strict';

{
  // 1. 変数の保持(localStorage)
  let level = Number(localStorage.getItem('level')) || 1;
  let xp = Number(localStorage.getItem('xp')) || 0;
  const quests = JSON.parse(localStorage.getItem('quests')) || [];
  let curseUntil = Number(localStorage.getItem('curseUntil')) || 0;
  let lastCheckedDate = localStorage.getItem('lastCheckedDate') || '';

  // 2. 要素の取得
  const currentLevelEL = document.getElementById('current-level');
  const currentXpEL = document.getElementById('current-xp');
  const neededXpEL = document.getElementById('needed-xp');
  const questInput = document.getElementById('quest-input');
  const difficultySelect = document.getElementById('difficulty-select');
  const addBtn = document.getElementById('add-btn');
  const questList = document.getElementById('quest-list');
  const body = document.querySelector('body');
  const penaltyTriggerBtn = document.getElementById('penalty-trigger');

  // 3. 便利・保存関数
  function openDay() {
    const d = new Date();
    return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
  }

  function localCurseuntil() {
    localStorage.setItem('curseUntil', curseUntil);
  }

  function localSet() {
    localStorage.setItem('quests', JSON.stringify(quests));
  }

  function updateStatusDisplay() {
    currentLevelEL.textContent = level;
    currentXpEL.textContent = xp;
    neededXpEL.textContent = level * 100;
  }

  function checkCurseStatus() {
    const now = Date.now();
    if (now < curseUntil) {
      body.classList.add('curse');
      console.log("あなたは呪われています...");
    } else {
      body.classList.remove('curse');
      curseUntil = 0;
      localCurseuntil();
    }
  }


  // 4. 【追加】自動日付・サボり検知チェック関数
  function autoDateCheck() {
    const todayStr = openDay();
    const now = Date.now();
    // 【第1ゲート】すでに呪われている場合は、日付チェックをスルーして呪い継続
    if (now < curseUntil) {
      checkCurseStatus();
      localStorage.setItem('lastCheckedDate', todayStr);
      return;
    }
    // 【第2ゲート】日付が変わったかどうかを判定
    if (lastCheckedDate !== todayStr && lastCheckedDate !== '') {
      // 【第3ゲート】未達成（isCompleted === false）のタスクが1つでもあるかチェック
      // JavaScriptの some() メソッドを使うと「1つでも条件に合うものがあるか」を調べられます
      const hasUncompletedQuest = quests.some(quest => quest.isCompleted === false);

      if (hasUncompletedQuest) {
        curseUntil = Date.now() + 604800000;
        localStorage.setItem('curseUntil', curseUntil);
        alert("自動検知:もう25歳、今までの敗北の歴史を変えるんじゃないのか？");
        checkCurseStatus();
      }
    }
    // 最後に「今日開いたよ」という証拠として、日付をローカルストレージに保存
    localStorage.setItem('lastCheckedDate', todayStr);
  }

  // 5. 画面の初期描画と自動チェック実行
  updateStatusDisplay();
  checkCurseStatus();
  autoDateCheck();

  // 6. クエストの1件描画ロジック
  const renderQuest = (quest) => {
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = quest.isCompleted;
    if (quest.isCompleted === true) {
      input.disabled = true;
    };
    input.addEventListener('change', () => {
      const now = Date.now();
      if (input.checked === true && quest.isCompleted === false) {
        if (now < curseUntil) {
          xp += 10;
        } else {
          if (quest.difficulty === '1') {
            xp += 10;
          } else if (quest.difficulty === '2') {
            xp += 30;
          } else {
            xp += 50;
          };
        }
        if (xp >= level * 100) {
          xp = xp - (level * 100);
          level++;
        };
        input.disabled = true;
        updateStatusDisplay();
        localStorage.setItem('level', JSON.stringify(level));
        localStorage.setItem('xp', JSON.stringify(xp));
      };
      quest.isCompleted = input.checked;
      localSet();
    });
    const span = document.createElement('span');
    span.textContent = quest.text;
    const label = document.createElement('label');
    label.appendChild(input);
    label.appendChild(span);
    const btn = document.createElement('button');
    btn.textContent = 'x';
    btn.addEventListener('click', () => {
      if (!confirm('Sure?')) {
        return;
      }
      li.remove();
      const index = quests.findIndex((item) => {
        return item.id === quest.id;
      });

      if (index !== -1) {
        quests.splice(index, 1);
      }
      localSet();
    });
    const li = document.createElement('li');
    li.appendChild(label);
    li.appendChild(btn);
    questList.appendChild(li);
  };

  // 7. クエスト全件描画
  const renderQuests = () => {
    quests.forEach((quest) => {
      renderQuest(quest);
    });
  };
  renderQuests();

  // 8. クエスト追加ボタンのイベント
  addBtn.addEventListener('click', () => {
    const text = questInput.value.trim();
    const difficulty = difficultySelect.value;

    if (text === '') return;
    const quest = {
      id: Date.now(),
      text: text,
      difficulty: difficulty,
      isCompleted: false,
    };
    renderQuest(quest);
    quests.push(quest);
    console.table(quests);
    localSet();
    questInput.value = '';
    questInput.focus();
  });

 // 9. 手動テスト用ペナルティボタンのイベント
  penaltyTriggerBtn.addEventListener('click', () => {
    curseUntil = Date.now() + 604800000;
    localCurseuntil();
    alert("もう25歳、今までの敗北の歴史を変えるんじゃないのか？");
    checkCurseStatus();
  });
}




// 1:削除ボタンが押されたら、まず quests 配列の中から findIndex() を使って、item.id と quest.id が一致するタスクの 【index】 を探して変数（例: index）に保存する。
// もし見つかった 【index】 が -1（存在しないという意味の数字）ではなかった場合、splice() を使って、配列の index 番目から 【1】個だけ 要素を削除する。
// 最後に、中身が書き換わった quests 配列を localSet() でローカルストレージに保存する。



// ①さぼったという判定の処理；アプリを開くたびにその開いた時の時間を保持しておく。二回目以降にアプリを開いた時には今回の保持した時間から前回の保持した時間を引いてその時間が２４時間を超えていたら呪いを発動する。
// ②呪いが発動した時点で、その時の時間を保持する。そして、そこから１週間(175時間)の間は常に画面を呪いの状態だとわかるようにCCSでクラスを作る。つまり、呪いが発動した時点の時間とその時間から175時間先の時間を保持して起き、アプリを開くたびに開いた時の時間から呪いが発動した時点の時間を引いてその時間が１７５時間過ぎた時間よりも大きくなるまでは呪いを続けて、超えたなら状態を戻す。
// ③上で書いた処理を強制的に再現できるようにして、ボタンを押した瞬間にアラートも出るようにする。



// ①最初に保持する変数；current-levelとcurrent-xp。あと、更新されたとしてもそれまでの変更内容を保持できるようにローカルストレージにtodoリストの内容も保持しておく必要がある。
// ※保持する変数（状態）の追加あなたが挙げた level, xp に加えて、「サボりの呪いがかかっているかどうかのフラグ（true / false）」と、「呪いが解ける日時」も変数として保持する必要があります。
// ②追加ボタンがクリックされた時の手順；quest-inputの内容とdifficulty-selectの難易度が適用されたli要素がul要素の中に追加されていく。→その内容をローカルストレージにオブジェクトとして保存json形式で→quest-inputのtext-contentを''にする→focus()でフォーカスを当てておく
// ③チェックボックスが押されてクエストがクリアされたとき；経験値はタスクに設定された難易度のXPの数だけ値を足す。もし次のレベルまでに必要なXP以上の値になっていたらレベルを１上げて、現在の経験値を更新する。あふれていたらその分の値も現在の経験値にたす。
// ※レベルアップ時の「溢れた経験値」の処理例えば、「残り10XPでレベルアップ」の時に「50XP（難易度3）」を獲得した場合。新しいXPは 0 + 40 = 40XP になり、次の必要XPは レベル×100 に跳ね上がります。この一連の計算を関数（命令のまとまり）として独立させるとコードが綺麗になります。