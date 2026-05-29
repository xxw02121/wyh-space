        // ==========================================
        // 0. 背景音乐控制
        // ==========================================
        const bgm = document.getElementById('bgmAudio');
        const musicBtn = document.getElementById('musicToggle');
        let musicStarted = false;
        let musicPlaying = false;
        let themeParticlesInterval = null;
        let activeThemeParticles = [];

        function toggleMusic() {
            if (!musicStarted) {
                bgm.volume = 0.4;
                bgm.play().then(() => {
                    musicStarted = true;
                    musicPlaying = true;
                    musicBtn.textContent = '🎵';
                    musicBtn.classList.add('playing');
                }).catch(e => {
                    console.log('音频播放需要用户交互:', e);
                });
                return;
            }
            if (musicPlaying) {
                bgm.pause();
                musicPlaying = false;
                musicBtn.textContent = '🔇';
                musicBtn.classList.remove('playing');
            } else {
                bgm.play();
                musicPlaying = true;
                musicBtn.textContent = '🎵';
                musicBtn.classList.add('playing');
            }
        }

        // 第一次点击台灯时尝试自动播放音乐
        let firstThemeClick = true;

        // 全局监听：当用户第一次点击页面的任何地方时，尝试自动播放音乐
        document.addEventListener('click', function() {
            if (!musicStarted) {
                bgm.volume = 0.4;
                bgm.play().then(() => {
                    musicStarted = true;
                    musicPlaying = true;
                    musicBtn.textContent = '🎵';
                    musicBtn.classList.add('playing');
                }).catch(e => {
                    // 浏览器策略可能拦截
                });
            }
        }, { once: true });

        // ==========================================
        // 1. 初始化星空
        // ==========================================
        function initStars() {
            const starryNight = document.getElementById('starryNight');
            const starCount = 20;
            for (let i = 0; i < starCount; i++) {
                const star = document.createElement('div');
                star.classList.add('star');
                const size = Math.random() * 2 + 1;
                star.style.width = `${size}px`;
                star.style.height = `${size}px`;
                star.style.left = `${Math.random() * 100}%`;
                star.style.top = `${Math.random() * 100}%`;
                star.style.animationDelay = `${Math.random() * 3}s`;
                star.style.animationDuration = `${Math.random() * 2 + 2}s`;
                starryNight.appendChild(star);
            }
        }
        initStars();

        // ==========================================
        // 2. 主题切换 + 首次自动播放音乐
        // ==========================================


        function toggleTheme() {
            const body = document.body;
            const currentTheme = body.getAttribute('data-theme');
            const lamp = document.getElementById('lampSwitch');
            
            if (currentTheme === 'dark') {
                body.removeAttribute('data-theme');
                lamp.textContent = '💡';
                createSparkles(window.innerWidth / 2, 40, 8);
                startThemeParticles(null);
            } else if (!currentTheme) {
                body.setAttribute('data-theme', 'child');
                lamp.textContent = '🎈';
                createSparkles(window.innerWidth / 2, 40, 8);
                startThemeParticles('child');
            } else {
                body.setAttribute('data-theme', 'dark');
                lamp.textContent = '🌙';
                createSparkles(window.innerWidth / 2, 40, 8);
                startThemeParticles('dark');
            }

            // 第一次点击台灯时自动开始播放音乐
            if (firstThemeClick && !musicStarted) {
                firstThemeClick = false;
                bgm.volume = 0.4;
                bgm.play().then(() => {
                    musicStarted = true;
                    musicPlaying = true;
                    musicBtn.textContent = '🎵';
                    musicBtn.classList.add('playing');
                }).catch(e => {
                    console.log('音频播放被拦截:', e);
                });
            }
        }

        // ==========================================
        // 3. 抽屉弹窗
        // ==========================================
        const overlay = document.getElementById('drawerOverlay');
        const sheet = document.getElementById('drawerSheet');
        const dIcon = document.getElementById('drawerIcon');
        const dTitle = document.getElementById('drawerTitle');
        const dText = document.getElementById('drawerText');

        function openSheet(icon, title, text) {
            dIcon.textContent = icon;
            dTitle.textContent = title;
            dText.innerHTML = text;
            overlay.classList.add('active');
        }

        function closeSheet() {
            overlay.classList.remove('active');
            
            // 检查是否需要触发隐藏保底提示 (只在关闭盲盒弹窗时触发，且本轮未提示过)
            if (isLotterySheetOpen && !hasDrawnGrandPrize && !isPityMode && !hasPromptedPity) {
                hasPromptedPity = true;
                setTimeout(() => {
                    showPityPrompt();
                }, 400);
            }
            isLotterySheetOpen = false;
        }

        function closeSheetOutside(e) {
            if (e.target === overlay) {
                closeSheet();
            }
        }

        // ==========================================
        // 4. 百科行点击
        // ==========================================
        function openWikiDetail(e, icon, title, desc) {
            if (e) {
                createSparkles(e.clientX, e.clientY, 8);
            }
            setTimeout(() => {
                openSheet(icon, `🔍 百科词条 · ${title}`, desc);
            }, 100);
        }

        // ==========================================
        // 5. 盲盒抽奖系统 (概率卡池)
        // ==========================================
        const couponTiers = {
            special: [
                { icon: "🧸", title: "「Jellycat 黄色系玩偶兑换卡」特等奖", desc: "🎉 <b>哇！恭喜抽中全场唯一限定特等奖！</b><br>凭此卡可以找 xxw 无条件兑换一只你心仪已久的 <b>Jellycat 黄色系玩偶（或包包挂件）</b>！不仅符合你最爱的颜色，还超级柔软治愈，随时挂在包包上陪着你！预算无阻，昏君买单！" }
            ],
            first: [
                { icon: "🎞️", title: "「拍立得相纸储备计划（20张）」一等奖", desc: "🎉 <b>恭喜抽中限定一等奖！</b><br>之前看到你发的那条抖音（有人给女朋友买了一床相纸），我一直默默记在心里啦。<br><br>虽然 xxw 的钱包目前实力有限，暂时还铺不满一整张床（钱包在默默流泪），但我决定先为你赞助 20 张相纸！够你拍一阵子啦，陪你一起记录接下来的所有美好瞬间！" }
            ],
            second: [
                { icon: "🎫", title: "「斗嘴打架无条件挨打卡」", desc: "持卡人专属特权：吵架斗嘴时出示此券，xxw 立刻闭嘴认输，并自愿伸出脑袋供小朋友捶两下出气。捶完后必须主动抱抱、亲亲，再哄到笑出来为止。<br><br><b>使用方向</b>：仅限往 xxw 这边挥拳，反方向无效。" },
                { icon: "🛌", title: "「免怒气起床气豁免金牌」", desc: "豁免特权：如果你在下午 4 点前醒来并伴有起床气，向我出示此牌，我将提供半小时无原则的拥抱与温柔安抚服务。" },
                { icon: "👑", title: "「无条件不讲理券」", desc: "<b>wyh小朋友专属特权</b>：使用后，wyh小朋友在此次辩论/争吵中无条件获得胜利，最终解释权归昏君（xxw）所有。" },
                { icon: "💆‍♀️", title: "「专属人工按摩放松券」", desc: "<b>解乏特权</b>：上课或者写作业累了？出示此券，男朋友立刻变身金牌技师，提供 20 分钟肩颈/头部放松按摩，按到你满意为止！" }
            ],
            third: [
                { icon: "☕", title: "「无偿咖啡外送代插吸管券」", desc: "贴心服务卡：当你需要喝咖啡或牛奶时，我负责点单、配送，并保质保量地为你<b>插好吸管</b>递到你手上。" },
                { icon: "🌙", title: "「深夜热量补给券」", desc: "<b>下晚课专属特权</b>：触发后自动长出一份深夜热腾腾的投喂，由 xxw 负责跑腿外送，喂饱肚子不挨饿！" },
                { icon: "🐺", title: "「孤狼学习免疫券」", desc: "<b>专注特权</b>：使用后，男朋友自动隐身闭嘴，绝对不打扰女王大人拔剑专心学习！" },
                { icon: "🎮", title: "「无条件陪玩券」", desc: "<b>娱乐特权</b>：无论多晚多累，只要你出示此券，男朋友无条件陪你打游戏、看剧或聊天，全听你的安排！" }
            ]
        };

        let isPityMode = false;
        let hasDrawnGrandPrize = false;
        let hasPromptedPity = false;
        let currentPrizes = [];
        let flippedState = [false, false, false];
        let isLotterySheetOpen = false;

        function getTwoPrizes(list, tierName) {
            let idx1 = Math.floor(Math.random() * list.length);
            let idx2 = Math.floor(Math.random() * list.length);
            while (idx2 === idx1) {
                idx2 = Math.floor(Math.random() * list.length);
            }
            const p1 = list[idx1];
            const p2 = list[idx2];
            return {
                icon: "🎊",
                title: `幸运双黄蛋！(${tierName})`,
                desc: `<div style="margin-bottom: 12px; border-bottom: 1px dashed rgba(255,255,255,0.2); padding-bottom: 12px;"><b>🎁 获得第一张券：${p1.title}</b><br>${p1.desc}</div><div><b>🎁 获得第二张券：${p2.title}</b><br>${p2.desc}</div>`
            };
        }

        function rollPrize() {
            if (isPityMode) {
                // 隐藏保底池：80% 概率中一等奖(相纸)，20% 概率中特等奖(Jellycat)
                const rand = Math.random() * 100;
                if (rand < 20) {
                    return couponTiers.special[0];
                } else {
                    return couponTiers.first[0];
                }
            }

            const rand = Math.random() * 100;
            if (rand < 5) {
                // 5% 概率特等奖
                return couponTiers.special[0];
            } else if (rand < 20) {
                // 15% 概率一等奖
                return couponTiers.first[0];
            } else if (rand < 50) {
                // 30% 概率二等奖，随机两张不同的
                return getTwoPrizes(couponTiers.second, "二等奖");
            } else {
                // 50% 概率三等奖，随机两张不同的
                return getTwoPrizes(couponTiers.third, "三等奖");
            }
        }

        function reshuffleCards(isPityTrigger = false) {
            if (!isPityTrigger) {
                isPityMode = false;
                hasDrawnGrandPrize = false;
                hasPromptedPity = false;
            }

            for (let i = 0; i < 3; i++) {
                const card = document.getElementById(`card${i}`);
                card.classList.remove('flipped');
                flippedState[i] = false;
            }

            setTimeout(() => {
                currentPrizes = [];
                for (let i = 0; i < 3; i++) {
                    currentPrizes.push(rollPrize());
                }

                for (let i = 0; i < 3; i++) {
                    document.getElementById(`frontIcon${i}`).textContent = currentPrizes[i].icon;
                    document.getElementById(`frontTitle${i}`).textContent = currentPrizes[i].title;
                }
            }, 300);

            const btn = document.querySelector('.reshuffle-btn');
            const rect = btn.getBoundingClientRect();
            createSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 12);
        }

        function showPityPrompt() {
            // 重置扫描舞台
            const scanStage = document.getElementById('pityScanStage');
            const finalStage = document.getElementById('pityFinalStage');
            const logEl = document.getElementById('pityLog');
            scanStage.style.display = 'flex';
            finalStage.style.display = 'none';
            logEl.innerHTML = '';

            document.getElementById('pityOverlay').classList.add('active');

            // 打字机日志序列 - 减慢整体节奏，给足悬念
            const lines = [
                { text: '> 正在扫描专属特权卡池...', cls: '', delay: 0 },
                { text: '> 正在检测本轮奖品概率分布...', cls: '', delay: 900 },
                { text: '⚠ 提示: 检测到当前轮次未出大奖 💤', cls: 'warn', delay: 2100 },
                { text: '> 正在紧急激活「终极男友特赦协议」...', cls: 'warn', delay: 3400 },
                { text: '✦ 专属隐藏条款 § 0601 解锁成功 ✦', cls: 'gold', delay: 4800 },
            ];

            lines.forEach(({ text, cls, delay }) => {
                setTimeout(() => {
                    const span = document.createElement('span');
                    span.className = 'pl-line' + (cls ? ' ' + cls : '') + ' pl-cursor';
                    logEl.appendChild(span);
                    let i = 0;
                    const timer = setInterval(() => {
                        span.textContent += text.charAt(i);
                        i++;
                        if (i >= text.length) {
                            clearInterval(timer);
                            span.classList.remove('pl-cursor');
                        }
                    }, 35); // 每个字停留 35ms，打字更有“嘀嘀嘀”的微节奏感
                }, delay);
            });

            // 打完后（最后一行约在 5600ms 打印完）在屏幕上安安静静地停驻 1.6 秒，拉满情感缓冲，再进入抖动和跳转
            setTimeout(() => {
                const sheet = document.getElementById('pitySheet');
                sheet.classList.add('pity-sheet-shake');
                setTimeout(() => {
                    sheet.classList.remove('pity-sheet-shake');
                    scanStage.style.display = 'none';
                    finalStage.style.display = 'block';
                }, 480);
            }, 7200);
        }

        function closePity(accepted) {
            document.getElementById('pityOverlay').classList.remove('active');
            if (accepted) {
                isPityMode = true;
                setTimeout(() => {
                    openSheet('💖', '终极保底池 · 装填完成', '保底卡池已上膛！<br><br>请再次点击卡牌翻开试试吧，这次<b>必出大奖</b>～');
                    isLotterySheetOpen = false;
                    reshuffleCards(true);
                }, 350);
            }
        }

        function closePityOutside(e) {
            if (e.target === document.getElementById('pityOverlay')) {
                closePity(false);
            }
        }

        function drawCard(index) {
            if (flippedState[index]) {
                const prize = currentPrizes[index];
                isLotterySheetOpen = true;
                openSheet(prize.icon, `✨ 特权卡：${prize.title}`, `${prize.desc}`);
                return;
            }

            flippedState[index] = true;
            const card = document.getElementById(`card${index}`);
            card.classList.add('flipped');

            const rect = card.getBoundingClientRect();
            const x = rect.left + rect.width / 2;
            const y = rect.top + rect.height / 2;
            createSparkles(x, y, 25);

            setTimeout(() => {
                const prize = currentPrizes[index];
                
                // 如果抽中了特等奖或一等奖，爆率稀有，触发额外礼花庆祝
                if (prize.title.includes('特等奖') || prize.title.includes('一等奖')) {
                    hasDrawnGrandPrize = true;
                    fireConfetti();
                    setTimeout(fireConfetti, 400);
                }

                isLotterySheetOpen = true;
                openSheet(prize.icon, `✨ 解锁特权：${prize.title}`, `${prize.desc}<br><br><span style="font-size:11px; color:var(--accent-gold);">— 截图保存该卡片，随时找我兑现特权 —</span>`);
            }, 550);
        }

        reshuffleCards();

        // ==========================================
        // 6. 金色粒子喷洒 & 彩带特效
        // ==========================================
        function fireConfetti() {
            const colors = ['#FFB7B2', '#FFDAC1', '#B5EAD7', '#C7CEEA', '#FF9AA2'];
            for (let i = 0; i < 60; i++) {
                const conf = document.createElement('div');
                conf.classList.add('sparkle');
                document.body.appendChild(conf);

                conf.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
                
                const size = Math.random() * 6 + 4;
                conf.style.width = `${size}px`;
                conf.style.height = `${size}px`;
                conf.style.borderRadius = Math.random() > 0.5 ? '50%' : '0'; // 混合圆点和方块
                
                conf.style.left = `${window.innerWidth / 2}px`;
                conf.style.top = `${window.innerHeight / 2}px`;

                const angle = Math.random() * Math.PI * 2;
                const distance = Math.random() * 15 + 5;
                const destX = Math.cos(angle) * distance * 20;
                const destY = Math.sin(angle) * distance * 20 + 200; // 落下去
                const rotation = Math.random() * 720;

                const animation = conf.animate([
                    { transform: 'translate(0, 0) scale(1) rotate(0deg)', opacity: 1 },
                    { transform: `translate(${destX}px, -${Math.random()*150+50}px) scale(1.2) rotate(${rotation/2}deg)`, offset: 0.3 },
                    { transform: `translate(${destX*1.5}px, ${destY}px) scale(0.8) rotate(${rotation}deg)`, opacity: 0 }
                ], {
                    duration: Math.random() * 1500 + 1000,
                    easing: 'cubic-bezier(0.1, 0.8, 0.3, 1)',
                    fill: 'forwards'
                });

                animation.onfinish = () => conf.remove();
            }
        }
        let activeSparklesCount = 0;
        function createSparkles(x, y, count) {
            if (activeSparklesCount > 50) return; // Prevent DOM explosion
            const colors = ['#E2B13C', '#F0CA6D', '#DFDBD3', '#FFFFFF', '#C5A880'];
            for (let i = 0; i < count; i++) {
                activeSparklesCount++;
                const sparkle = document.createElement('div');
                sparkle.classList.add('sparkle');
                document.body.appendChild(sparkle);

                sparkle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
                
                const size = Math.random() * 4 + 2;
                sparkle.style.width = `${size}px`;
                sparkle.style.height = `${size}px`;
                sparkle.style.left = `${x}px`;
                sparkle.style.top = `${y}px`;

                const angle = Math.random() * Math.PI * 2;
                const distance = Math.random() * 6 + 2;
                const destX = Math.cos(angle) * distance * 10;
                const destY = Math.sin(angle) * distance * 10 - 15;
                const rotation = Math.random() * 360;

                const animation = sparkle.animate([
                    { transform: 'translate(0, 0) scale(1) rotate(0deg)', opacity: 1 },
                    { transform: `translate(${destX}px, ${destY}px) scale(0.2) rotate(${rotation}deg)`, opacity: 0 }
                ], {
                    duration: Math.random() * 600 + 400,
                    easing: 'cubic-bezier(0.1, 0.8, 0.3, 1)',
                    fill: 'forwards'
                });

                animation.onfinish = () => {
                    sparkle.remove();
                    activeSparklesCount--;
                };
            }
        }

        // ==========================================
        // 7. 隐藏档案
        // ==========================================
        function toggleSecret() {
            const panel = document.getElementById('secretPanel');
            panel.classList.toggle('active');
            
            if (panel.classList.contains('active')) {
                const btn = document.querySelector('.secret-trigger');
                const rect = btn.getBoundingClientRect();
                createSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 20);
                
                setTimeout(() => {
                    window.scrollTo({
                        top: document.body.scrollHeight,
                        behavior: 'smooth'
                    });
                }, 300);
            }
        }

        // 点击头像触发微光
        document.getElementById('avatarBtn').addEventListener('click', function() {
            const rect = this.getBoundingClientRect();
            createSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 6);
        });

        // ==========================================
        // 8. 恋爱天数实时计数器
        // ==========================================
        const togetherDate = new Date('2026-04-07T00:00:00');

        function updateCounter() {
            const now = new Date();
            const diff = now - togetherDate;
            
            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((diff % (1000 * 60)) / 1000);

            document.getElementById('dayCount').textContent = days;
            document.getElementById('hourCount').textContent = String(hours).padStart(2, '0');
            document.getElementById('minCount').textContent = String(minutes).padStart(2, '0');
            document.getElementById('secCount').textContent = String(seconds).padStart(2, '0');
        }

        updateCounter();
        setInterval(updateCounter, 1000);

        // ==========================================
        // 9. 使用说明书翻页
        // ==========================================
        let currentManualPage = 0;
        const totalManualPages = 5;

        function initManualDots() {
            const dotsContainer = document.getElementById('manualDots');
            for (let i = 0; i < totalManualPages; i++) {
                const dot = document.createElement('div');
                dot.classList.add('manual-dot');
                if (i === 0) dot.classList.add('active');
                dotsContainer.appendChild(dot);
            }
        }
        initManualDots();

        function turnManualPage(direction) {
            const pages = document.querySelectorAll('.manual-page');
            const dots = document.querySelectorAll('.manual-dot');

            pages[currentManualPage].classList.remove('active');
            dots[currentManualPage].classList.remove('active');

            currentManualPage += direction;
            if (currentManualPage < 0) currentManualPage = 0;
            if (currentManualPage >= totalManualPages) currentManualPage = totalManualPages - 1;

            pages[currentManualPage].classList.add('active');
            dots[currentManualPage].classList.add('active');

            document.getElementById('manualPrev').disabled = currentManualPage === 0;
            document.getElementById('manualNext').disabled = currentManualPage === totalManualPages - 1;
        }

        // ==========================================
        // 10. 默契问答系统
        // ==========================================
        const quizData = [
            {
                question: "xxw 平时最喜欢玩的游戏是什么？",
                options: ["原神", "王者荣耀", "英雄联盟 (LOL)", "绝地求生"],
                answer: 2,
                explain: "是 LOL 啦！不过就算游戏再好玩，也没有陪你重要~ 🎮"
            },
            {
                question: "xxw 惹 wyh 生气后，脑子里的第一反应是什么？",
                options: ["完了完了，赶紧想怎么哄她", "讲道理，试图说服她", "装死逃避现实", "觉得是她无理取闹"],
                answer: 0,
                explain: "绝对是第一个！惹你生气了我比谁都慌，满脑子都是怎么滑跪道歉求原谅！😭"
            },
            {
                question: "xxw 第一次见到 wyh 时，心里最真实的 OS 是什么？",
                options: ["看起来挺普通的吧", "这也太可爱了吧！", "感觉好像不太好相处", "怎么是个话痨啊"],
                answer: 1,
                explain: "当时眼睛根本离不开你，心里只有一个念头：这也太可爱了吧！😍"
            },
            {
                question: "xxw 觉得自己的女朋友 wyh 最大的缺点是什么？",
                options: ["脾气有时候太倔了", "总是让我猜她在想什么", "魅力太大，总让我分心", "买的东西太多了"],
                answer: 2,
                explain: "这算缺点吗？明明是致命的吸引力！满脑子都是你，完全没法专心做别的事！✨"
            },
            {
                question: "xxw 接下来最想和 wyh 一起去完成的事情是？",
                options: ["在游戏里狠狠赢她一次", "各玩各的手机互不打扰", "故意跟她抬杠把她惹哭", "永远像现在这样在一起"],
                answer: 3,
                explain: "不管未来去哪里、做什么，只要未来的每一天都有你在身边就好。❤️"
            }
        ];

        let currentQuiz = 0;
        let quizAnswered = new Array(quizData.length).fill(false);
        let quizCorrect = 0;

        function initQuizProgress() {
            const container = document.getElementById('quizProgress');
            container.innerHTML = '';
            for (let i = 0; i < quizData.length; i++) {
                const dot = document.createElement('div');
                dot.classList.add('quiz-progress-dot');
                if (i === 0) dot.classList.add('current');
                container.appendChild(dot);
            }
        }

        function renderQuiz(index) {
            const q = quizData[index];
            const container = document.getElementById('quizContainer');
            
            let html = `<div class="quiz-question">${q.question}</div><div class="quiz-options">`;
            q.options.forEach((opt, i) => {
                html += `<div class="quiz-option" id="qopt_${index}_${i}" onclick="answerQuiz(event, ${index}, ${i})">${opt}</div>`;
            });
            html += '</div>';
            container.innerHTML = html;

            // 如果已经回答过则显示状态
            if (quizAnswered[index]) {
                const options = container.querySelectorAll('.quiz-option');
                options.forEach((opt, i) => {
                    opt.style.pointerEvents = 'none';
                    if (i === q.answer) opt.classList.add('correct');
                });
            }

            document.getElementById('quizNextBtn').classList.toggle('show', quizAnswered[index] && index < quizData.length - 1);

            // 更新进度点
            const dots = document.querySelectorAll('.quiz-progress-dot');
            dots.forEach((dot, i) => {
                dot.classList.remove('current');
                if (quizAnswered[i]) dot.classList.add('done');
                if (i === index) dot.classList.add('current');
            });
        }

        function answerQuiz(e, qIndex, optIndex) {
            if (quizAnswered[qIndex]) return;
            quizAnswered[qIndex] = true;

            const q = quizData[qIndex];
            const options = document.querySelectorAll('.quiz-option');

            options.forEach((opt, i) => {
                opt.style.pointerEvents = 'none';
                if (i === q.answer) {
                    opt.classList.add('correct');
                    opt.innerHTML += ' ✓';
                } else if (i === optIndex && optIndex !== q.answer) {
                    opt.classList.add('wrong');
                    opt.innerHTML += ' ✗';
                }
            });

            if (optIndex === q.answer) quizCorrect++;

            const resultEl = document.getElementById('quizResult');
            resultEl.innerHTML = q.explain;

            // 检查是否全部回答完
            const allDone = quizAnswered.every(x => x);
            if (allDone) {
                setTimeout(() => {
                    resultEl.innerHTML = `🎉 答题完成！你答对了 ${quizCorrect}/${quizData.length} 题。${quizCorrect === quizData.length ? '<br>满分过关！看来你不仅满脑子是我，而且对我了如指掌嘛！' : quizCorrect >= 3 ? '<br>及格啦！看来你平时没少关注我，下次争取拿满分喔～' : '<br>嗯…看来某人平时没有好好复习男朋友的资料哦，罚你多亲我两下！'}<br><br><button class="piano-enter-btn" onclick="restartQuiz()" style="font-size: 12px; padding: 6px 15px;">重新挑战 ↻</button>`;
                    if (quizCorrect === quizData.length) {
                        fireConfetti();
                        setTimeout(fireConfetti, 500);
                        setTimeout(fireConfetti, 1000);
                    }
                }, 1500);
            }

            // 显示下一题按钮
            if (qIndex < quizData.length - 1) {
                document.getElementById('quizNextBtn').classList.add('show');
            }

            // 更新进度点
            const dots = document.querySelectorAll('.quiz-progress-dot');
            dots[qIndex].classList.add('done');

            // 粒子效果
            if (e) createSparkles(e.clientX, e.clientY, 10);
        }

        function nextQuizQuestion() {
            currentQuiz++;
            if (currentQuiz >= quizData.length) return;
            document.getElementById('quizResult').innerHTML = '';
            document.getElementById('quizNextBtn').classList.remove('show');
            renderQuiz(currentQuiz);
        }

        function restartQuiz() {
            currentQuiz = 0;
            quizAnswered = new Array(quizData.length).fill(false);
            quizCorrect = 0;
            document.getElementById('quizResult').innerHTML = '';
            document.getElementById('quizNextBtn').classList.remove('show');
            const container = document.getElementById('quizProgress');
            container.innerHTML = '';
            initQuizProgress();
            renderQuiz(0);
        }

        initQuizProgress();
        renderQuiz(0);

        // ==========================================
        // 11. 许愿星瓶
        // ==========================================
        let wishes = [];

        function addWish() {
            const input = document.getElementById('wishInput');
            const text = input.value.trim();
            if (!text) return;

            wishes.push(text);
            input.value = '';

            // 在瓶子里加一颗星
            const bottle = document.getElementById('bottleDisplay');
            const star = document.createElement('span');
            star.classList.add('wish-star');
            star.textContent = ['⭐', '🌟', '✨', '💫'][Math.floor(Math.random() * 4)];
            star.style.animationDelay = `${Math.random() * 2}s`;
            bottle.appendChild(star);

            // 更新计数
            document.getElementById('wishCount').textContent = `WISHES: ${wishes.length}`;

            // 加入列表
            const list = document.getElementById('wishList');
            const item = document.createElement('div');
            item.classList.add('wish-list-item');
            item.innerHTML = `⭐ ${text}`;
            list.prepend(item);

            // 显示查看按钮
            document.getElementById('wishToggleBtn').style.display = 'inline-block';

            // 粒子效果与礼花
            const btn = document.querySelector('.wish-submit');
            const rect = btn.getBoundingClientRect();
            createSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 15);
            
            // 许愿成功小礼花
            fireConfetti();
        }

        // 回车提交
        document.getElementById('wishInput').addEventListener('keydown', function(e) {
            if (e.key === 'Enter') addWish();
        });

        function toggleWishList() {
            const list = document.getElementById('wishList');
            const btn = document.getElementById('wishToggleBtn');
            list.classList.toggle('expanded');
            btn.textContent = list.classList.contains('expanded') ? '收起心愿 ▴' : '查看所有心愿 ▾';
        }

        // ==========================================
        // 12. GSAP 动画系统
        // ==========================================
        let gsapAnimationsInitialized = false;
        let gsapReduceMotion = false;

        function initGsapAnimations() {
            if (gsapAnimationsInitialized) return;
            gsapAnimationsInitialized = true;
            document.body.dataset.gsapReady = 'true';
            const heroTitle = document.querySelector('.header-title');
            if (heroTitle) heroTitle.dataset.gsapAnimated = 'true';

            const sections = Array.from(document.querySelectorAll('.fade-in-section'));
            sections.forEach(el => { el.dataset.gsapObserved = 'true'; });

            if (!window.gsap) {
                document.querySelectorAll('.fade-in-section').forEach(el => el.classList.add('visible'));
                const title = document.querySelector('.header-title');
                if (title) title.dataset.gsapAnimated = 'true';
                return;
            }

            gsap.registerEffect({
                name: 'softReveal',
                effect: (targets, config) => gsap.fromTo(targets,
                    { autoAlpha: 0, y: config.y, scale: config.scale },
                    {
                        autoAlpha: 1,
                        y: 0,
                        scale: 1,
                        duration: config.duration,
                        ease: config.ease,
                        stagger: config.stagger,
                        clearProps: 'transform,opacity,visibility'
                    }
                ),
                defaults: { y: 24, scale: 0.98, duration: 0.72, ease: 'power3.out', stagger: 0.08 }
            });

            gsapReduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            const title = document.querySelector('.header-title');
            if (title) title.dataset.gsapAnimated = 'true';
            if (gsapReduceMotion) {
                gsap.set(['.fade-in-section', '.header-title', '.avatar-container', '.brand-code'], { autoAlpha: 1, clearProps: 'transform' });
                document.querySelectorAll('.fade-in-section').forEach(el => el.classList.add('visible'));
                return;
            }

            const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
            
            // 找出首屏立刻要看见的两个主板块
            const firstBatch = ['#sec-counter', '#sec-letter'];
            const immediateSections = firstBatch.map(id => document.querySelector(id)).filter(Boolean);
            immediateSections.forEach(el => {
                el.dataset.gsapRevealed = 'true';
                el.classList.add('visible');
            });

            // 头部元素与首屏卡片以 staggered 流线型平滑淡出呈现，杜绝闪烁和碎片感
            heroTl
                .from('.brand-code', { autoAlpha: 0, y: -12, duration: 0.5 })
                .from('.avatar-container', { autoAlpha: 0, y: 18, scale: 0.82, duration: 0.65, ease: 'back.out(1.8)' }, '<0.08')
                .from('.header-title', { autoAlpha: 0, y: 16, duration: 0.62 }, '<0.12')
                .from('.header-desc', { autoAlpha: 0, y: 10, duration: 0.48 }, '<0.12') // 对齐 header-desc 命名
                .from(immediateSections, {
                    autoAlpha: 0,
                    y: 28,
                    scale: 0.985,
                    duration: 0.72,
                    stagger: 0.12,
                    clearProps: 'transform,opacity,visibility'
                }, '<0.15');

            const revealSection = (section) => {
                if (!section || section.dataset.gsapRevealed === 'true') return;
                section.dataset.gsapRevealed = 'true';
                section.classList.add('visible');
                gsap.effects.softReveal(section, { y: 28, scale: 0.985, duration: 0.65 });
            };

            const isInViewport = (section) => {
                const rect = section.getBoundingClientRect();
                return rect.top < window.innerHeight * 0.92 && rect.bottom > 0;
            };

            const revealObserver = new IntersectionObserver(entries => {
                entries.forEach(entry => {
                    if (!entry.isIntersecting) return;
                    revealSection(entry.target);
                    revealObserver.unobserve(entry.target);
                });
            }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

            // 剩下的其他页面卡片在滚动到视区时再优雅浮现
            sections.forEach(el => {
                if (firstBatch.includes('#' + el.id)) return;
                if (isInViewport(el)) {
                    revealSection(el);
                } else {
                    revealObserver.observe(el);
                }
            });

            requestAnimationFrame(() => {
                sections.forEach(el => {
                    if (firstBatch.includes('#' + el.id)) return;
                    if (isInViewport(el)) revealSection(el);
                });
            });
        }
        window.initGsapAnimations = initGsapAnimations;

        function animatePianoRoomEnter() {
            const room = document.getElementById('pianoRoom');
            if (!room) return;
            room.dataset.gsapEntered = 'true';
            const score = document.getElementById('castleScorePanel');
            if (score) score.dataset.gsapAnimated = 'true';
            if (!window.gsap || gsapReduceMotion) return;

            gsap.killTweensOf(['.piano-room-body', '.piano-score-panel', '.piano-room-keyboard-area', '.piano-room-engraving']);
            const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
            tl.fromTo('.piano-room-engraving', { autoAlpha: 0, y: -8 }, { autoAlpha: 1, y: 0, duration: 0.4 })
              .fromTo('.piano-room-body', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.55 }, '<0.05')
              .fromTo('.piano-score-panel', { autoAlpha: 0, y: 18, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.55 }, '<0.12')
              .fromTo('.piano-room-keyboard-area', { autoAlpha: 0, y: 42 }, { autoAlpha: 1, y: 0, duration: 0.72, ease: 'expo.out' }, '<0.04');
        }
        window.animatePianoRoomEnter = animatePianoRoomEnter;

        // ==========================================
        // 13. 全屏线上琴房
        // ==========================================
        const pianoNotes = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
        const keyFreq = {};
        for (let oct = 1; oct <= 7; oct++) {
            pianoNotes.forEach((n, i) => {
                keyFreq[n + oct] = 440 * Math.pow(2, ((oct - 4) * 12 + (i - 9)) / 12);
            });
        }

        let pianoCtx = null;
        let pianoMaster = null;
        let isPianoRecording = false;
        let recordStartTime = 0;
        let recordedNotes = [];
        const activePianoPointers = new Map();
        const activePianoKeyCounts = new Map();
        let castleGuideActive = false;
        let castleGuideIndex = 0;
        window.castleGuideIndex = castleGuideIndex;
        const pianoSampleBases = [
            { midi: 21, file: '21.mp3' },
            { midi: 33, file: '33.mp3' },
            { midi: 45, file: '45.mp3' },
            { midi: 57, file: '57.mp3' },
            { midi: 69, file: '69.mp3' },
            { midi: 81, file: '81.mp3' },
            { midi: 93, file: '93.mp3' },
            { midi: 105, file: '105.mp3' }
        ];
        const pianoSampleBuffers = new Map();
        window.pianoSampleBases = pianoSampleBases;
        window.pianoSampleReady = false;
        window.pianoSoundEngine = 'synth-fallback';
        let pianoSampleLoadingPromise = null;
        window.wasMusicPlayingBeforePiano = false;

        const pcKeyMap = {
            'A': 'C4', 'W': 'C#4', 'S': 'D4', 'E': 'D#4', 'D': 'E4',
            'F': 'F4', 'T': 'F#4', 'G': 'G4', 'Y': 'G#4', 'H': 'A4',
            'U': 'A#4', 'J': 'B4', 'K': 'C5', 'O': 'C#5', 'L': 'D5',
            'P': 'D#5', ';': 'E5', "'": 'F5'
        };

        const jianpuFMap = {
            '1': 'F',
            '2': 'G',
            '3': 'A',
            '4': 'A#',
            '#4': 'B',
            '5': 'C',
            '#5': 'C#',
            '6': 'D',
            '7': 'E'
        };

        const castleGuideTokens = [
            "3'", "2'", "1'", "1'", "2'", "1'", "2'", "2'", '7', '6', '6', '7',
            "1'", '7', "1'", "3'", '7', '5', '6', '5', '6', "1'", '5', '3',
            '4', '3', '4', "1'", '7', '#4', '#4', '7', '7', '6', '7',
            "1'", '7', "1'", "3'", '7', '3', '4', '5', '6', '6', '5', '6', "1'",
            '5', '3', '4', "1'", '7', '7', "1'", "2'", "3'", "1'",
            "1'", '7', '6', '7', '#5', '6', '6', '7', "1'", '7', "1'", "3'"
        ];

        const castleGuideScore = castleGuideTokens.map(token => {
            const note = jianpuTokenToNote(token);
            return { note, label: token };
        }).filter(item => item.note);

        const castleScoreBars = [
            ["3'", "2'", "1'", "1'"], ["2'", "1'", "2'", "2'"], ['7', '6', '6', '7'], ["1'", '7', "1'", "3'"],
            ['7', '5', '6', '5'], ['6', "1'", '5', '3'], ['4', '3', '4', "1'"], ['7', '#4', '#4', '7'],
            ['7', '6', '7'], ["1'", '7', "1'", "3'"], ['7', '3', '4', '5'], ['6', '6', '5', '6', "1'"],
            ['5', '3', '4', "1'"], ['7', '7', "1'", "2'"], ["3'", "1'"], ["1'", '7', '6', '7'],
            ['#5', '6', '6', '7'], ["1'", '7', "1'", "3'"]
        ];

        function initAudio() {
            preparePianoSamples();
            if (!pianoCtx) {
                pianoCtx = new (window.AudioContext || window.webkitAudioContext)();
                const compressor = pianoCtx.createDynamicsCompressor();
                compressor.threshold.value = -22;
                compressor.knee.value = 24;
                compressor.ratio.value = 8;
                compressor.attack.value = 0.006;
                compressor.release.value = 0.22;

                const delay = pianoCtx.createDelay(0.6);
                delay.delayTime.value = 0.16;
                const delayGain = pianoCtx.createGain();
                delayGain.gain.value = 0.12;

                pianoMaster = pianoCtx.createGain();
                pianoMaster.gain.value = 0.72;
                pianoMaster.connect(compressor);
                pianoMaster.connect(delay);
                delay.connect(delayGain);
                delayGain.connect(compressor);
                compressor.connect(pianoCtx.destination);
            }
            if (pianoCtx.state === 'suspended') pianoCtx.resume();
        }

        function preparePianoSamples() {
            if (window.pianoSampleReady) return Promise.resolve(true);
            if (pianoSampleLoadingPromise) return pianoSampleLoadingPromise;

            if (!pianoCtx) {
                pianoCtx = new (window.AudioContext || window.webkitAudioContext)();
            }

            const promises = pianoSampleBases.map(sample => {
                if (pianoSampleBuffers.has(sample.midi)) return Promise.resolve();
                return fetch(`piano-samples/${sample.file}`)
                    .then(r => r.arrayBuffer())
                    .then(b => pianoCtx.decodeAudioData(b))
                    .then(buffer => pianoSampleBuffers.set(sample.midi, buffer))
                    .catch(e => console.error(e));
            });

            pianoSampleLoadingPromise = Promise.all(promises).then(() => {
                window.pianoSampleReady = pianoSampleBuffers.size > 0;
                window.pianoSoundEngine = window.pianoSampleReady ? 'sampled-piano' : 'synth-fallback';
                return window.pianoSampleReady;
            });
            return pianoSampleLoadingPromise;
        }
        window.preparePianoSamples = preparePianoSamples;

        function getNearestPianoSample(midi) {
            let best = pianoSampleBases[0];
            let bestDistance = Math.abs(midi - best.midi);
            pianoSampleBases.forEach(sample => {
                const distance = Math.abs(midi - sample.midi);
                if (distance < bestDistance) {
                    best = sample;
                    bestDistance = distance;
                }
            });
            return best;
        }

        function startSampledPianoVoice(noteName, velocity = 0.82) {
            preparePianoSamples();
            if (!window.pianoSampleReady || !pianoCtx) return null;
            const midi = noteToMidi(noteName);
            const sample = getNearestPianoSample(midi);
            const buffer = pianoSampleBuffers.get(sample.midi);
            if (!buffer) return null;

            const source = pianoCtx.createBufferSource();
            source.buffer = buffer;
            source.playbackRate.value = Math.pow(2, (midi - sample.midi) / 12);
            
            const gain = pianoCtx.createGain();
            const now = pianoCtx.currentTime;
            
            gain.gain.setValueAtTime(0, now);
            gain.gain.linearRampToValueAtTime(Math.min(1, Math.max(0.15, velocity)), now + 0.01);
            
            source.connect(gain);
            gain.connect(pianoMaster);
            
            source.start(0);
            return { engine: 'sampled-piano', source, gain, stopped: false };
        }

        function startPianoVoice(noteName, velocity = 0.78) {
            initAudio();
            const sampled = startSampledPianoVoice(noteName, velocity);
            if (sampled) return sampled;

            const freq = keyFreq[noteName];
            if (!freq) return null;

            const now = pianoCtx.currentTime;
            const gain = pianoCtx.createGain();
            const filter = pianoCtx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(Math.min(7200, freq * 9), now);
            filter.Q.value = 0.72;

            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.exponentialRampToValueAtTime(0.36 * velocity, now + 0.018);
            gain.gain.exponentialRampToValueAtTime(0.19 * velocity, now + 0.24);

            filter.connect(gain);
            gain.connect(pianoMaster);

            const main = pianoCtx.createOscillator();
            const body = pianoCtx.createOscillator();
            const shimmer = pianoCtx.createOscillator();
            const mainGain = pianoCtx.createGain();
            const bodyGain = pianoCtx.createGain();
            const shimmerGain = pianoCtx.createGain();

            main.type = 'triangle';
            body.type = 'sine';
            shimmer.type = 'sine';
            main.frequency.setValueAtTime(freq, now);
            body.frequency.setValueAtTime(freq * 0.998, now);
            shimmer.frequency.setValueAtTime(freq * 2.01, now);
            mainGain.gain.value = 0.82;
            bodyGain.gain.value = 0.38;
            shimmerGain.gain.value = 0.08;

            main.connect(mainGain);
            body.connect(bodyGain);
            shimmer.connect(shimmerGain);
            mainGain.connect(filter);
            bodyGain.connect(filter);
            shimmerGain.connect(filter);

            [main, body, shimmer].forEach(osc => osc.start(now));
            return { engine: 'synth-fallback', gain, oscillators: [main, body, shimmer], stopped: false };
        }

        function releasePianoVoice(voice, release = 0.55) {
            if (!voice || voice.stopped || !pianoCtx) return;
            voice.stopped = true;
            const now = pianoCtx.currentTime;
            
            if (voice.engine === 'sampled-piano') {
                voice.gain.gain.cancelScheduledValues(now);
                voice.gain.gain.setTargetAtTime(0, now, release / 5);
                try { voice.source.stop(now + release + 0.1); } catch (e) {}
                return;
            }
            
            voice.gain.gain.cancelScheduledValues(now);
            voice.gain.gain.setTargetAtTime(0.0001, now, Math.max(0.03, release / 5));
            voice.oscillators.forEach(osc => {
                try { osc.stop(now + release + 0.12); } catch (e) {}
            });
        }

        function playTone(noteName, duration = 1.35, velocity = 0.72) {
            const voice = startPianoVoice(noteName, velocity);
            if (!voice) return;
            setTimeout(() => releasePianoVoice(voice, 0.62), duration * 1000);
        }

        function jianpuTokenToNote(token) {
            if (!token || token === '0') return null;
            let clean = token.trim();
            let octaveShift = 0;
            while (clean.endsWith("'")) {
                octaveShift++;
                clean = clean.slice(0, -1);
            }
            while (clean.endsWith(",")) {
                octaveShift--;
                clean = clean.slice(0, -1);
            }
            const noteName = jianpuFMap[clean];
            if (!noteName) return null;
            let octave = 4 + octaveShift;
            if (noteName === 'C' || noteName === 'C#' || noteName === 'D' || noteName === 'E') octave += 1;
            return noteName + octave;
        }

        function noteToJianpuLabel(noteName) {
            const match = noteName.match(/^([A-G]#?)(\d)$/);
            if (!match) return noteName;
            const pitch = match[1];
            const octave = Number(match[2]);
            const pitchToDegree = {
                F: '1',
                G: '2',
                A: '3',
                'A#': '4',
                B: '#4',
                C: '5',
                'C#': '#5',
                D: '6',
                E: '7'
            };
            const baseOctave = (pitch === 'C' || pitch === 'C#' || pitch === 'D' || pitch === 'E') ? 5 : 4;
            const degree = pitchToDegree[pitch];
            if (!degree) return '';
            const shift = octave - baseOctave;
            if (shift > 0) return degree + "'".repeat(shift);
            if (shift < 0) return degree + ",".repeat(Math.abs(shift));
            return degree;
        }

        window.addEventListener('keydown', e => {
            if (!document.getElementById('pianoRoom').classList.contains('active')) return;
            if (e.repeat) return;
            const key = e.key.toUpperCase();
            if (pcKeyMap[key]) {
                const el = document.querySelector(`.piano-room-keyboard [data-note="${pcKeyMap[key]}"]`);
                if (el) pressPianoKey(el, { pointerId: 'kb_' + key, preventDefault: () => {} });
            }
        });

        window.addEventListener('keyup', e => {
            if (!document.getElementById('pianoRoom').classList.contains('active')) return;
            const key = e.key.toUpperCase();
            if (pcKeyMap[key]) {
                releasePianoPointer({ pointerId: 'kb_' + key, preventDefault: () => {} });
            }
        });

        function enterPianoRoom() {
            window.wasMusicPlayingBeforePiano = musicPlaying;
            if (musicPlaying) toggleMusic();
            
            // Show transition door
            const door = document.getElementById('pianoDoor');
            door.classList.add('active');
            document.body.style.overflow = 'hidden';
            
            setTimeout(() => {
                document.getElementById('pianoRoom').classList.add('active');
                renderDoubleKeyboard();
                initPianoAmbient();
                animatePianoRoomEnter();
                
                setTimeout(() => {
                    door.classList.remove('active');
                    if (window.innerWidth < 768 && !window.pianoMobilePromptShown) {
                        window.pianoMobilePromptShown = true;
                        openSheet('🎹 温馨提示', '建议使用电脑体验', '<div style="font-size:14px; text-align:center; color:var(--text-main); line-height:1.6;">手机屏幕比较小，琴键有些挤。<br>为了最好的沉浸式弹琴体验，<br><strong>请在电脑浏览器上打开本网页！</strong><br><br>在电脑上还可以直接敲击键盘弹奏哦～<br><br><span style="font-size:12px; color:var(--text-muted);">（手机端目前恢复为了双排键盘模式）</span></div>');
                    }
                }, 800);
            }, 1200);
        }

        function exitPianoRoom() {
            document.getElementById('pianoRoom').classList.remove('active');
            document.body.style.overflow = '';
            activePianoPointers.forEach(item => releasePianoVoice(item.voice, 0.2));
            activePianoPointers.clear();
            activePianoKeyCounts.clear();
            document.querySelectorAll('.piano-room-keyboard .active').forEach(el => el.classList.remove('active'));
            
            if (window.wasMusicPlayingBeforePiano && !musicPlaying) {
                toggleMusic();
            }
        }

        function renderDoubleKeyboard() {
            const upper = document.getElementById('pianoRoomKeysUpper');
            const lower = document.getElementById('pianoRoomKeysLower');
            
            if (window.innerWidth >= 768) {
                if (upper) {
                    upper.innerHTML = '';
                    upper.classList.add('is-hidden-row');
                }
                if (lower) {
                    lower.classList.remove('is-hidden-row');
                    renderNoteRange('pianoRoomKeysLower', 'C3', 'E6');
                }
            } else {
                if (upper) {
                    upper.classList.remove('is-hidden-row');
                    renderNoteRange('pianoRoomKeysUpper', 'C3', 'B3');
                }
                if (lower) {
                    lower.classList.remove('is-hidden-row');
                    renderNoteRange('pianoRoomKeysLower', 'C4', 'B4');
                }
            }
            renderCastleScore();
            updateCastleGuideUI();
        }

        function noteToMidi(noteName) {
            const match = noteName.match(/^([A-G]#?)(\d)$/);
            if (!match) return 60;
            const offsets = { C:0, 'C#':1, D:2, 'D#':3, E:4, F:5, 'F#':6, G:7, 'G#':8, A:9, 'A#':10, B:11 };
            return (Number(match[2]) + 1) * 12 + offsets[match[1]];
        }

        function midiToNote(midi) {
            const names = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
            return names[midi % 12] + (Math.floor(midi / 12) - 1);
        }

        function renderNoteRange(containerId, startNote, endNote) {
            const container = document.getElementById(containerId);
            if (!container) return;
            container.innerHTML = '';
            const startMidi = noteToMidi(startNote);
            const endMidi = noteToMidi(endNote);
            const range = [];
            for (let m = startMidi; m <= endMidi; m++) range.push(midiToNote(m));
            renderKeys(container, range);
        }

        function renderRow(containerId, startOctave, numOctaves) {
            const container = document.getElementById(containerId);
            if (!container) return;
            container.innerHTML = '';

            const range = [];
            for (let oct = startOctave; oct < startOctave + numOctaves; oct++) {
                pianoNotes.forEach(n => range.push(n + oct));
            }
            range.push('C' + (startOctave + numOctaves)); // Include the top C

            renderKeys(container, range);
        }

        function renderKeys(container, range) {
            const whites = range.filter(n => !n.includes('#'));
            const totalW = whites.length;

            // White keys
            range.forEach(note => {
                if (!note.includes('#')) {
                    const k = document.createElement('div');
                    k.className = 'pk-white';
                    k.setAttribute('data-note', note);
                    bindPianoKey(k);
                    const lbl = document.createElement('span');
                    lbl.className = 'key-label';
                    lbl.textContent = noteToJianpuLabel(note);
                    k.appendChild(lbl);
                    container.appendChild(k);
                }
            });

            // Black keys
            let wIdx = 0;
            range.forEach(note => {
                if (!note.includes('#')) { wIdx++; }
                else {
                    const k = document.createElement('div');
                    k.className = 'pk-black';
                    k.setAttribute('data-note', note);
                    bindPianoKey(k);
                    k.style.left = (wIdx / totalW * 100) + '%';
                    k.style.width = (100 / totalW * 0.58) + '%';
                    const lbl = document.createElement('span');
                    lbl.className = 'key-label';
                    lbl.textContent = noteToJianpuLabel(note);
                    k.appendChild(lbl);
                    container.appendChild(k);
                }
            });
        }


        function initPianoAmbient() {
            const a = document.getElementById('pianoRoomAmbient');
            if (!a || a.children.length > 0) return;
            for (let i = 0; i < 35; i++) {
                const p = document.createElement('div');
                p.className = 'ambient-particle';
                p.style.left = Math.random() * 100 + '%';
                p.style.top = Math.random() * 100 + '%';
                p.style.animationDelay = (Math.random() * 6) + 's';
                p.style.animationDuration = (Math.random() * 4 + 3) + 's';
                const s = Math.random() * 3 + 1;
                p.style.width = s + 'px';
                p.style.height = s + 'px';
                a.appendChild(p);
            }
        }

        function bindPianoKey(el) {
            el.addEventListener('pointerdown', e => pressPianoKey(el, e));
            el.addEventListener('pointerup', releasePianoPointer);
            el.addEventListener('pointercancel', releasePianoPointer);
            el.addEventListener('lostpointercapture', releasePianoPointer);
            el.addEventListener('contextmenu', e => e.preventDefault());
        }

        function markPianoKey(el, isDown) {
            const note = el.getAttribute('data-note');
            const count = activePianoKeyCounts.get(note) || 0;
            if (isDown) {
                activePianoKeyCounts.set(note, count + 1);
                el.classList.add('active');
                animatePianoKeyPress(el, true);
            } else {
                const next = Math.max(0, count - 1);
                if (next === 0) {
                    activePianoKeyCounts.delete(note);
                    el.classList.remove('active');
                    animatePianoKeyPress(el, false);
                } else {
                    activePianoKeyCounts.set(note, next);
                }
            }
        }

        function animatePianoKeyPress(el, isDown) {
            if (!window.gsap || gsapReduceMotion) return;
            gsap.to(el, {
                y: isDown ? 4 : 0,
                duration: isDown ? 0.05 : 0.16,
                ease: isDown ? 'power1.out' : 'power3.out',
                overwrite: 'auto'
            });
        }

        function pressPianoKey(el, e) {
            if (e) {
                if (e.preventDefault) e.preventDefault();
                try { el.setPointerCapture(e.pointerId); } catch (err) {}
            }
            const pointerId = e ? e.pointerId : 'manual';
            if (activePianoPointers.has(pointerId)) return;
            
            const note = el.getAttribute('data-note');
            const voice = startPianoVoice(note);
            const startedAt = Date.now();
            const recordItem = isPianoRecording ? { n: note, t: startedAt - recordStartTime, d: 180 } : null;
            if (isPianoRecording) {
                recordedNotes.push(recordItem);
            }
            activePianoPointers.set(pointerId, { el, voice, startedAt, recordItem });
            markPianoKey(el, true);
            handleCastleGuidePress(note, el);
            const rect = el.getBoundingClientRect();
            createSparkles(rect.left + rect.width / 2, rect.top + rect.height * 0.8, 8);
        }

        function toggleCastleGuide() {
            castleGuideActive = !castleGuideActive;
            if (castleGuideActive) {
                castleGuideIndex = 0;
                window.castleGuideIndex = castleGuideIndex;
            }
            const btn = document.getElementById('castleGuideBtn');
            if (btn) btn.textContent = castleGuideActive ? '↺ 重来高亮' : '✨ 跟弹高亮';
            updateCastleGuideUI();
        }

        function clearCastleGuideMarks() {
            document.querySelectorAll('.pk-guide-next, .pk-guide-wrong').forEach(el => {
                el.classList.remove('pk-guide-next', 'pk-guide-wrong');
            });
            document.querySelectorAll('.piano-score-note.current').forEach(el => {
                el.classList.remove('current');
            });
        }

        function updateCastleGuideUI() {
            clearCastleGuideMarks();
            if (!castleGuideActive) return;
            if (castleGuideIndex >= castleGuideScore.length) {
                castleGuideActive = false;
                castleGuideIndex = 0;
                window.castleGuideIndex = castleGuideIndex;
                const btn = document.getElementById('castleGuideBtn');
                if (btn) btn.textContent = '✨ 跟弹高亮';
                fireConfetti();
                return;
            }
            const current = castleGuideScore[castleGuideIndex];
            const key = document.querySelector(`#pianoRoomKeysLower [data-note="${current.note}"]`);
            if (key) key.classList.add('pk-guide-next');
            const scoreNote = document.querySelector(`[data-score-index="${castleGuideIndex}"]`);
            if (scoreNote) scoreNote.classList.add('current');
        }

        function handleCastleGuidePress(note, el) {
            if (!castleGuideActive || castleGuideIndex >= castleGuideScore.length) return;
            const target = castleGuideScore[castleGuideIndex];
            if (note === target.note) {
                castleGuideIndex++;
                window.castleGuideIndex = castleGuideIndex;
                setTimeout(updateCastleGuideUI, 120);
            } else {
                el.classList.add('pk-guide-wrong');
                setTimeout(() => el.classList.remove('pk-guide-wrong'), 240);
            }
        }

        function renderCastleScore() {
            const container = document.getElementById('castleScoreLines');
            if (!container || container.children.length > 0) return;
            let scoreIndex = 0;
            for (let i = 0; i < castleScoreBars.length; i += 3) {
                const row = document.createElement('div');
                row.className = 'piano-score-row';
                castleScoreBars.slice(i, i + 3).forEach(bar => {
                    const barEl = document.createElement('span');
                    barEl.className = 'piano-score-bar';
                    bar.forEach(token => {
                        const note = document.createElement('span');
                        note.className = 'piano-score-note';
                        note.textContent = token;
                        note.setAttribute('data-score-index', scoreIndex);
                        scoreIndex++;
                        barEl.appendChild(note);
                    });
                    row.appendChild(barEl);
                });
                container.appendChild(row);
            }
        }

        function releasePianoPointer(e) {
            if (!e) return;
            const item = activePianoPointers.get(e.pointerId);
            if (!item) return;
            e.preventDefault();
            activePianoPointers.delete(e.pointerId);
            releasePianoVoice(item.voice, 0.46);
            markPianoKey(item.el, false);
            if (item.recordItem) {
                item.recordItem.d = Math.max(100, Date.now() - item.startedAt);
            }
        }

        function toggleRecord() {
            const btn = document.getElementById('recordBtn');
            if (!isPianoRecording) {
                isPianoRecording = true;
                recordedNotes = [];
                recordStartTime = Date.now();
                btn.innerHTML = '⏹ 停止录制';
                btn.classList.add('recording');
                document.getElementById('playMyBtn').style.display = 'none';
                document.getElementById('shareBtn').style.display = 'none';
            } else {
                isPianoRecording = false;
                btn.innerHTML = '🔴 重新录制';
                btn.classList.remove('recording');
                if (recordedNotes.length > 0) {
                    document.getElementById('playMyBtn').style.display = 'inline-flex';
                    document.getElementById('shareBtn').style.display = 'inline-flex';
                }
            }
        }

        function playCurrentRecord() { playScore(recordedNotes); }

        function playScore(score) {
            if (!score || score.length === 0) return;
            if (musicPlaying) toggleMusic();
            // Auto-open piano room if not open
            const room = document.getElementById('pianoRoom');
            if (!room.classList.contains('active')) {
                enterPianoRoom();
                setTimeout(() => doPlayback(score), 2200);
            } else {
                doPlayback(score);
            }
        }

        function doPlayback(score) {
            score.forEach(item => {
                setTimeout(() => {
                    const elUpper = document.querySelector(`#pianoRoomKeysUpper [data-note="${item.n}"]`);
                    const elLower = document.querySelector(`#pianoRoomKeysLower [data-note="${item.n}"]`);
                    const el = elLower || elUpper;
                    const duration = Math.max(0.18, Math.min(2.8, (item.d || 420) / 1000));
                    
                    if (el) {
                        playTone(item.n, duration, 0.76);
                        el.classList.add('active');
                        setTimeout(() => el.classList.remove('active'), Math.min(800, duration * 1000));
                        const rect = el.getBoundingClientRect();
                        createSparkles(rect.left + rect.width / 2, rect.top, 4);
                    } else {
                        playTone(item.n, duration, 0.76);
                    }
                }, item.t);
            });
        }

        function generatePianoCode() {
            if (recordedNotes.length === 0) return;
            const b64 = btoa(JSON.stringify(recordedNotes));
            
            const room = document.getElementById('pianoRoom');
            room.style.zIndex = '9998';
            
            navigator.clipboard.writeText(b64).then(() => {
                openSheet('✨ 录制成功', '已自动复制到剪贴板', 
                    `<div style="font-size:14px; text-align:center; color:var(--text-main);">
                        回放码已经自动复制到你的剪贴板啦！<br><br>
                        直接发给 xxw，<br>
                        他就能原封不动地听到你的独奏。
                    </div>
                    <textarea style="width:100%; height:60px; font-size:10px; background:var(--hero-bg); color:var(--accent-gold); border:1px solid var(--accent-gold); padding:8px; border-radius:4px; margin-top:15px;" readonly>${b64}</textarea>
                    <div style="font-size:11px; color:var(--text-muted); margin-top:8px; text-align:center;">（如果没有复制成功，请手动全选复制上方代码）</div>`
                );
                setTimeout(() => { room.style.zIndex = ''; }, 300);
            }).catch(err => {
                openSheet('✨ 录制成功', '请手动复制', `<div style="font-size:14px; text-align:center;">长按全选下方代码发给 xxw：</div><textarea style="width:100%; height:80px; font-size:10px; background:var(--hero-bg); color:var(--accent-gold); border:1px solid var(--accent-gold); padding:8px; border-radius:4px; margin-top:8px;" readonly>${b64}</textarea>`);
                setTimeout(() => { room.style.zIndex = ''; }, 300);
            });
        }

        function loadPianoCode() {
            openSheet('🎹', '加载专属回放', `
                <div style="text-align:center;">
                    <div style="font-size:12px; color:var(--text-muted); margin-bottom:15px;">请输入 wyh 发给你的专属回放码</div>
                    <textarea id="pianoCodeInput" style="width:100%; height:80px; font-size:10px; background:var(--hero-bg); color:var(--accent-gold); border:1px solid var(--accent-gold); padding:8px; border-radius:4px; margin-bottom:15px;" placeholder="在此粘贴回放码..."></textarea>
                    <button onclick="submitPianoCode()" style="background:var(--accent-gold); color:#000; border:none; padding:8px 20px; border-radius:20px; font-family:var(--font-heading); font-weight:bold; cursor:pointer;">开始回放</button>
                </div>
            `);
        }

        function submitPianoCode() {
            const input = document.getElementById('pianoCodeInput');
            if(!input) return;
            const code = input.value.trim();
            if(!code) return;
            try {
                const score = JSON.parse(atob(code));
                if (Array.isArray(score) && score.length > 0) {
                    closeSheet();
                    playScore(score);
                } else {
                    input.value = '';
                    input.placeholder = '回放码似乎是空的哦！';
                }
            } catch (e) {
                input.value = '';
                input.placeholder = '解析失败，请检查是否复制完整！';
            }
        }

        // ==========================================
        // 14. 假报错进场验证动画
        // ==========================================
        // 打字机特效函数 (全局作用域)
        function typeText(el, text, speed, cb) {
            el.style.display = 'block';
            el.textContent = '';
            let i = 0;
            let timer = setInterval(() => {
                el.textContent += text.charAt(i);
                i++;
                if(i >= text.length) {
                    clearInterval(timer);
                    if(cb) cb();
                }
            }, speed);
        }

        window.addEventListener('load', function() {
            // Block scrolling initially with fixed position to prevent Safari overscroll
            document.body.style.position = 'fixed';
            document.body.style.width = '100%';
            document.body.style.height = '100%';
            document.body.style.overflow = 'hidden';
            // Scroll to top to ensure clean state
            window.scrollTo(0, 0);
            
            const line1 = document.getElementById('loaderLine1');
            const barContainer = document.getElementById('loaderBarContainer');
            const fill = document.getElementById('loaderFill');
            const percent = document.getElementById('loaderPercent');
            const terminal = document.getElementById('loaderTerminal');
            const line2 = document.getElementById('loaderLine2');
            const line3 = document.getElementById('loaderLine3');
            const line4 = document.getElementById('loaderLine4');
            const btn = document.getElementById('verifyBtn');

            // Start Sequence
            setTimeout(() => {
                typeText(line1, '正在为 wyh 加载专属空间...', 40, () => {
                    barContainer.style.display = 'flex';
                    let p = 0;
                    
                    // 模拟真实加载速度：快 -> 慢 -> 极慢 -> 卡住
                    function updateProgress() {
                        let step = 0;
                        let delay = 0;
                        
                        if (p < 60) {
                            step = Math.floor(Math.random() * 10) + 5; // 早期极快
                            delay = 40;
                        } else if (p < 85) {
                            step = Math.floor(Math.random() * 5) + 2; // 中期中等
                            delay = 100;
                        } else {
                            step = Math.floor(Math.random() * 2) + 1; // 晚期极慢
                            delay = 300;
                        }
                        
                        p += step;
                        if(p >= 98) p = 98;
                        
                        fill.style.width = p + '%';
                        percent.textContent = p + '%';
                        
                        if(p < 98) {
                            setTimeout(updateProgress, delay);
                        } else {
                            // 卡在 98%，等待 1.5 秒后报错
                            setTimeout(triggerError, 1500);
                        }
                    }
                    
                    setTimeout(updateProgress, 100);
                });
            }, 600);

            function triggerError() {
                // Visual glitch
                terminal.classList.add('shake-effect');
                document.getElementById('fakeLoaderOverlay').style.background = '#1a0000';
                fill.style.background = '#ff3333';
                document.querySelector('.loader-bar').style.borderColor = '#ff3333';
                
                // Error messages
                typeText(line2, '⚠️ 错误: 检测到用户尚未完成认证', 30, () => {
                    setTimeout(() => {
                        typeText(line3, '❌ error404: "xxw天下第一好" 未找到', 30, () => {
                            setTimeout(() => {
                                typeText(line4, '🔐 要求验证: 请在心中默念三遍“xxw天下第一好”以完成身份验证', 30, () => {
                                    setTimeout(() => {
                                        btn.style.display = 'block';
                                    }, 400);
                                });
                            }, 600);
                        });
                    }, 500);
                });
            }
        });

        function passVerification() {
            const btn = document.getElementById('verifyBtn');
            const fill = document.getElementById('loaderFill');
            const percent = document.getElementById('loaderPercent');
            const line5 = document.getElementById('loaderLine5');
            const overlay = document.getElementById('fakeLoaderOverlay');
            
            btn.style.display = 'none';
            document.getElementById('fakeLoaderOverlay').style.background = '#000';
            fill.style.background = '#0f0';
            document.querySelector('.loader-bar').style.borderColor = '#0f0';
            
            fill.style.width = '100%';
            percent.textContent = '100%';
            
            setTimeout(() => {
                typeText(line5, '✅ 验证通过。认证成功，欢迎回来，wyh。', 30, () => {
                    setTimeout(() => {
                        overlay.classList.add('split-open');
                        
                        // 触发梦幻的星云粒子爆散
                        triggerCelestialStarburst(window.innerWidth / 2, window.innerHeight / 2);
                        
                        // 主视口配合做出“拨开云雾”的高级微缩放对焦
                        const viewport = document.querySelector('.mobile-viewport');
                        if (viewport) {
                            viewport.classList.add('viewport-focus-enter');
                        }
                        
                        // Restore body scroll safely
                        document.body.style.position = '';
                        document.body.style.width = '';
                        document.body.style.height = '';
                        document.body.style.overflow = ''; 

                        // 音乐响起的瞬间，底下的页面元素立刻优雅地同步出场，毫无等待和卡顿
                        if(!musicStarted) toggleMusic();
                        initGsapAnimations();
                        
                        setTimeout(() => {
                            overlay.style.display = 'none';
                        }, 1400); // 配合新动画 1.4s 之后完全移除遮罩
                    }, 1000);
                });
            }, 400);
        }
        // ==========================================
        // 14.5. 星辰粒子爆发特效 (Celestial Starburst)
        // ==========================================
        function triggerCelestialStarburst(originX, originY) {
            const container = document.getElementById('starburstContainer');
            if (!container) return;
            container.innerHTML = '';

            const particleCount = 55; // 高密度粒子爆发
            const chars = ['✦', '⭐', '✨', '•', '✧'];
            const colors = [
                '#FFE082', // 亮金
                '#FFB7B2', // 樱粉
                '#FFF0D4', // 暖白
                '#B3E5FC', // 晴空蓝
                '#E8F5E9'  // 翡翠绿
            ];

            const activeParticles = [];

            for (let i = 0; i < particleCount; i++) {
                const el = document.createElement('div');
                el.className = 'burst-particle';
                el.textContent = chars[Math.floor(Math.random() * chars.length)];
                
                // 物理随机参数
                const angle = Math.random() * Math.PI * 2; // 360度抛射
                // 爆发速度梯度：内层爆射与外层爆射结合
                const speed = (Math.random() * 9) + (i % 2 === 0 ? 3 : 7);
                const size = (Math.random() * 12) + 10; // 10px - 22px
                const color = colors[Math.floor(Math.random() * colors.length)];

                el.style.setProperty('--color', color);
                el.style.setProperty('--size', size + 'px');
                
                // 初始物理属性
                const particle = {
                    el,
                    x: originX,
                    y: originY,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed - 1.5, // 略微带有一点向上抛的初速度
                    gravity: 0.12, // 细腻的引力沉降
                    drag: 0.955,   // 优雅的大阻尼滑行
                    opacity: 1.0,
                    scale: 1.0,
                    rot: Math.random() * 360,
                    rotSpeed: (Math.random() * 8) - 4
                };

                el.style.left = originX + 'px';
                el.style.top = originY + 'px';
                container.appendChild(el);
                activeParticles.push(particle);
            }

            // 物理渲染主循环
            let startFrame = null;
            function updatePhysics(timestamp) {
                if (!startFrame) startFrame = timestamp;
                const elapsed = timestamp - startFrame;
                
                let aliveCount = 0;

                activeParticles.forEach(p => {
                    if (p.opacity <= 0.02) {
                        p.el.style.display = 'none';
                        return;
                    }
                    aliveCount++;

                    // 应用阻尼和引力
                    p.vx *= p.drag;
                    p.vy = (p.vy + p.gravity) * p.drag;
                    
                    // 位置递增
                    p.x += p.vx;
                    p.y += p.vy;

                    // 旋转和收尾淡出
                    p.rot += p.rotSpeed;
                    p.opacity -= 0.015;
                    p.scale = Math.max(0, p.scale - 0.01);

                    // 写入 DOM
                    p.el.style.transform = "translate(-50%, -50%) translate(" + (p.x - originX) + "px, " + (p.y - originY) + "px) scale(" + p.scale + ") rotate(" + p.rot + "deg)";
                    p.el.style.opacity = p.opacity;
                });

                if (aliveCount > 0 && elapsed < 2000) {
                    requestAnimationFrame(updatePhysics);
                } else {
                    container.innerHTML = ''; // 清理
                }
            }

            requestAnimationFrame(updatePhysics);
        }

        // ==========================================
        // 15. 土星悬浮导航球
        // ==========================================
        let saturnOpen = false;
        function toggleSaturnMenu() {
            saturnOpen = !saturnOpen;
            document.getElementById('saturnMenu').classList.toggle('active', saturnOpen);
            document.getElementById('saturnBackdrop').classList.toggle('active', saturnOpen);
        }
        function saturnGo(id) {
            toggleSaturnMenu();
            const el = document.getElementById(id);
            if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                // Highlight briefly
                el.style.boxShadow = '0 0 25px rgba(226,177,60,0.4)';
                setTimeout(() => { el.style.boxShadow = ''; }, 1500);
            }
        }
        // Auto-hide saturn nav on scroll
        let saturnScrollTimer = null;
        window.addEventListener('scroll', () => {
            const nav = document.getElementById('saturnNav');
            if (saturnOpen) return;
            nav.classList.add('hide');
            clearTimeout(saturnScrollTimer);
            saturnScrollTimer = setTimeout(() => {
                nav.classList.remove('hide');
            }, 800);
        });

        // ==========================================
        // 16. 平行宇宙卡片滑动指示器
        // ==========================================
        (function initUniverseDots() {
            const scroll = document.getElementById('universeScroll');
            const dotsWrap = document.getElementById('universeDots');
            if (!scroll || !dotsWrap) return;
            const cards = scroll.querySelectorAll('.universe-card');
            cards.forEach((_, i) => {
                const dot = document.createElement('div');
                dot.classList.add('universe-dot');
                if (i === 0) dot.classList.add('active');
                dotsWrap.appendChild(dot);
            });
            scroll.addEventListener('scroll', () => {
                const idx = Math.round(scroll.scrollLeft / (scroll.scrollWidth / cards.length));
                dotsWrap.querySelectorAll('.universe-dot').forEach((d, i) => {
                    d.classList.toggle('active', i === idx);
                });
            });
        })();

        // ==========================================
        // 17. 记忆拼图游戏引擎
        // ==========================================
        let puzzleTiles = [];
        let puzzleEmptyIdx = 8;
        let puzzleMoves = 0;
        let puzzleStartTime = 0;
        let puzzleTimer = null;
        let puzzleSolved = false;

        function openPuzzle() {
            puzzleSolved = false;
            puzzleMoves = 0;
            document.getElementById('puzzleGrid').style.display = 'grid';
            document.getElementById('puzzleReveal').style.display = 'none';
            document.getElementById('puzzleMsg').classList.remove('show');
            initPuzzle();
            document.getElementById('puzzleOverlay').classList.add('active');
            document.body.style.overflow = 'hidden';
            puzzleStartTime = Date.now();
            puzzleTimer = setInterval(updatePuzzleStats, 1000);
            updatePuzzleStats();
        }

        function closePuzzle() {
            document.getElementById('puzzleOverlay').classList.remove('active');
            document.body.style.overflow = '';
            clearInterval(puzzleTimer);
        }

        function initPuzzle() {
            // Generate solvable puzzle: tiles 0-7 are image pieces, 8 is empty
            puzzleTiles = [0,1,2,3,4,5,6,7,8];
            // Shuffle by making random valid moves (guarantees solvability)
            puzzleEmptyIdx = 8;
            for (let i = 0; i < 200; i++) {
                const neighbors = getNeighbors(puzzleEmptyIdx);
                const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
                [puzzleTiles[puzzleEmptyIdx], puzzleTiles[pick]] = [puzzleTiles[pick], puzzleTiles[puzzleEmptyIdx]];
                puzzleEmptyIdx = pick;
            }
            renderPuzzle();
        }

        function getNeighbors(idx) {
            const row = Math.floor(idx / 3), col = idx % 3;
            const n = [];
            if (row > 0) n.push(idx - 3);
            if (row < 2) n.push(idx + 3);
            if (col > 0) n.push(idx - 1);
            if (col < 2) n.push(idx + 1);
            return n;
        }

        function renderPuzzle() {
            const grid = document.getElementById('puzzleGrid');
            grid.innerHTML = '';
            puzzleTiles.forEach((tile, idx) => {
                const el = document.createElement('div');
                el.classList.add('puzzle-tile');
                if (tile === 8) {
                    el.classList.add('empty');
                } else {
                    const row = Math.floor(tile / 3);
                    const col = tile % 3;
                    el.style.backgroundImage = 'url(5.jpg)';
                    el.style.backgroundPosition = `${col * 50}% ${row * 50}%`;
                }
                el.addEventListener('click', () => moveTile(idx));
                grid.appendChild(el);
            });
        }

        function moveTile(idx) {
            if (puzzleSolved) return;
            const neighbors = getNeighbors(idx);
            if (!neighbors.includes(puzzleEmptyIdx)) return;
            // Swap
            [puzzleTiles[idx], puzzleTiles[puzzleEmptyIdx]] = [puzzleTiles[puzzleEmptyIdx], puzzleTiles[idx]];
            puzzleEmptyIdx = idx;
            puzzleMoves++;
            renderPuzzle();
            updatePuzzleStats();
            // Check win
            if (puzzleTiles.every((t, i) => t === i)) {
                puzzleSolved = true;
                clearInterval(puzzleTimer);
                setTimeout(() => onPuzzleWin(), 300);
            }
        }

        function updatePuzzleStats() {
            const elapsed = Math.floor((Date.now() - puzzleStartTime) / 1000);
            document.getElementById('puzzleStats').textContent = `MOVES: ${puzzleMoves} · TIME: ${elapsed}s`;
        }

        function onPuzzleWin() {
            const elapsed = Math.floor((Date.now() - puzzleStartTime) / 1000);
            // Hide grid, show complete image
            document.getElementById('puzzleGrid').style.display = 'none';
            const reveal = document.getElementById('puzzleReveal');
            reveal.style.display = 'block';
            // Show message
            document.getElementById('puzzleFinalStats').textContent = `用时 ${elapsed} 秒 · 移动 ${puzzleMoves} 步`;
            setTimeout(() => {
                document.getElementById('puzzleMsg').classList.add('show');
            }, 500);
            // Celebration
            fireConfetti();
            setTimeout(fireConfetti, 600);
            // Sparkles around the image
            const rect = reveal.getBoundingClientRect();
            createSparkles(rect.left + rect.width/2, rect.top + rect.height/2, 30);
        }

        // ==========================================
        // 18. 增强主题粒子系统
        // ==========================================


        function clearThemeParticles() {
            clearInterval(themeParticlesInterval);
            activeThemeParticles.forEach(el => el.remove());
            activeThemeParticles = [];
        }

        function startThemeParticles(theme) {
            clearThemeParticles();
            if (theme === 'dark') {
                // Shooting stars every 4-8s
                themeParticlesInterval = setInterval(() => {
                    const star = document.createElement('div');
                    star.classList.add('shooting-star');
                    star.style.top = (Math.random() * 30) + '%';
                    star.style.left = (Math.random() * 40 + 50) + '%';
                    document.body.appendChild(star);
                    activeThemeParticles.push(star);
                    star.style.animation = `shootAcross ${Math.random() * 0.8 + 0.6}s linear forwards`;
                    star.addEventListener('animationend', () => {
                        star.remove();
                        activeThemeParticles = activeThemeParticles.filter(s => s !== star);
                    });
                }, Math.random() * 4000 + 4000);
            } else if (!theme) {
                // Tyndall light spots
                themeParticlesInterval = setInterval(() => {
                    const spot = document.createElement('div');
                    spot.classList.add('tyndall-spot');
                    const size = Math.random() * 60 + 30;
                    spot.style.width = size + 'px';
                    spot.style.height = size + 'px';
                    spot.style.left = (Math.random() * 90) + '%';
                    spot.style.animationDuration = (Math.random() * 6 + 10) + 's';
                    document.body.appendChild(spot);
                    activeThemeParticles.push(spot);
                    spot.addEventListener('animationend', () => {
                        spot.remove();
                        activeThemeParticles = activeThemeParticles.filter(s => s !== spot);
                    });
                }, 1500);
            } else if (theme === 'child') {
                // Colorful bubbles
                const colors = ['rgba(255,183,178,0.3)', 'rgba(255,218,193,0.3)', 'rgba(181,234,215,0.3)', 'rgba(199,206,234,0.3)'];
                themeParticlesInterval = setInterval(() => {
                    const bubble = document.createElement('div');
                    bubble.classList.add('theme-bubble');
                    const size = Math.random() * 25 + 15;
                    bubble.style.width = size + 'px';
                    bubble.style.height = size + 'px';
                    bubble.style.left = (Math.random() * 90) + '%';
                    bubble.style.bottom = '-40px';
                    bubble.style.borderColor = colors[Math.floor(Math.random() * colors.length)];
                    bubble.style.animationDuration = (Math.random() * 5 + 8) + 's';
                    bubble.addEventListener('click', (e) => {
                        e.stopPropagation();
                        bubble.style.animation = 'bubblePop 0.3s forwards';
                        setTimeout(() => {
                            bubble.remove();
                            activeThemeParticles = activeThemeParticles.filter(b => b !== bubble);
                        }, 300);
                    });
                    document.body.appendChild(bubble);
                    activeThemeParticles.push(bubble);
                    bubble.addEventListener('animationend', () => {
                        if (bubble.parentNode) {
                            bubble.remove();
                            activeThemeParticles = activeThemeParticles.filter(b => b !== bubble);
                        }
                    });
                }, 1200);
            }
        }

        // Start particles for initial dark theme
        startThemeParticles('dark');

        // ==========================================
        // 19. 许愿瓶 localStorage 持久化
        // ==========================================
        (function loadSavedWishes() {
            const saved = localStorage.getItem('wyh_wishes');
            if (!saved) return;
            try {
                const arr = JSON.parse(saved);
                if (!Array.isArray(arr) || arr.length === 0) return;
                wishes = arr;
                const bottle = document.getElementById('bottleDisplay');
                const list = document.getElementById('wishList');
                arr.forEach(text => {
                    // Add star to bottle
                    const star = document.createElement('span');
                    star.classList.add('wish-star');
                    star.textContent = ['⭐','🌟','✨','💫'][Math.floor(Math.random()*4)];
                    star.style.animationDelay = `${Math.random()*2}s`;
                    bottle.appendChild(star);
                    // Add to list
                    const item = document.createElement('div');
                    item.classList.add('wish-list-item');
                    item.innerHTML = `⭐ ${text}`;
                    list.prepend(item);
                });
                document.getElementById('wishCount').textContent = `WISHES: ${wishes.length}`;
                document.getElementById('wishToggleBtn').style.display = 'inline-block';
            } catch(e) {}
        })();

        // Patch addWish to save to localStorage
        const _originalAddWish = addWish;
        addWish = function() {
            _originalAddWish();
            localStorage.setItem('wyh_wishes', JSON.stringify(wishes));
        };

        // ==========================================
        // 18. ScrollTrigger 视界线裂隙 & 时间膨胀微交互
        // ==========================================
        function initAdvancedScrollEffects() {
            if (!window.gsap || !window.ScrollTrigger || gsapReduceMotion) return;
            gsap.registerPlugin(ScrollTrigger);

            const universeSec = document.getElementById('sec-universe');
            
            // Global vertical scroll photo speed up
            let vScrollTimeout;
            let lastVScroll = window.scrollY;
            let lastVTime = Date.now();

            let vTicking = false;

            window.addEventListener('scroll', () => {
                if (!vTicking) {
                    window.requestAnimationFrame(() => {
                        const now = Date.now();
                        const dt = Math.max(1, now - lastVTime);
                        const currentScroll = window.scrollY;
                        const dy = currentScroll - lastVScroll;
                        const velocity = Math.abs(dy / dt);
                        
                        lastVScroll = currentScroll;
                        lastVTime = now;

                        const speedMulti = 1 + velocity * 1.5; 
                        document.querySelectorAll('.orbit-photo').forEach((el) => {
                            el.getAnimations().forEach(anim => {
                                gsap.to(anim, { playbackRate: speedMulti, duration: 0.1, overwrite: 'auto' });
                            });
                        });

                        clearTimeout(vScrollTimeout);
                        vScrollTimeout = setTimeout(() => {
                            document.querySelectorAll('.orbit-photo').forEach((el) => {
                                el.getAnimations().forEach(anim => {
                                    gsap.to(anim, { playbackRate: 1, duration: 0.3, overwrite: 'auto' });
                                });
                            });
                        }, 100);
                        vTicking = false;
                    });
                    vTicking = true;
                }
            });

            if (universeSec) {
                gsap.set(universeSec, { 
                    clipPath: 'polygon(0% 50%, 100% 50%, 100% 50%, 0% 50%)',
                    scale: 0.9,
                    filter: 'brightness(2) blur(10px)'
                });
                
                const riftLine = document.createElement('div');
                riftLine.className = 'rift-line';
                universeSec.parentNode.insertBefore(riftLine, universeSec);

                ScrollTrigger.create({
                    trigger: universeSec,
                    start: 'top 65%', 
                    end: 'top 20%', 
                    scrub: 1,
                    onUpdate: (self) => {
                        const p = self.progress;
                        
                        // Card opening
                        const top = 50 - p * 50;
                        const bottom = 50 + p * 50;
                        universeSec.style.clipPath = `polygon(0% ${top}%, 100% ${top}%, 100% ${bottom}%, 0% ${bottom}%)`;
                        
                        const scale = 0.9 + p * 0.1;
                        const blur = 10 * (1 - p);
                        const bright = 1 + (1 - p);
                        universeSec.style.transform = `scale(${scale})`;
                        universeSec.style.filter = `brightness(${bright}) blur(${blur}px)`;
                        
                        // Rift line expanding and fading
                        riftLine.style.top = (universeSec.offsetTop + universeSec.offsetHeight/2) + 'px';
                        
                        if (p < 0.5) {
                            // expanding width
                            riftLine.style.width = (p * 2 * 100) + '%';
                            riftLine.style.opacity = p * 2;
                            riftLine.style.height = '4px';
                        } else {
                            // fading out and getting thicker
                            riftLine.style.width = '100%';
                            riftLine.style.opacity = (1 - p) * 2;
                            riftLine.style.height = (4 + (p - 0.5) * 20) + 'px';
                        }
                    },
                    onLeave: () => {
                        universeSec.style.clipPath = 'none';
                        universeSec.style.transform = 'none';
                        universeSec.style.filter = 'none';
                        riftLine.style.display = 'none';
                    },
                    onEnterBack: () => {
                        riftLine.style.display = 'block';
                    }
                });
            }

            const universeScroll = document.getElementById('universeScroll');
            const universeCards = document.querySelectorAll('.universe-card');
            
            if (universeScroll && universeCards.length > 0) {
                let scrollTimeout;
                let lastScrollLeft = universeScroll.scrollLeft;
                let lastTime = Date.now();
                let hTicking = false;
                
                universeScroll.addEventListener('scroll', () => {
                    if (!hTicking) {
                        window.requestAnimationFrame(() => {
                            const now = Date.now();
                            const dt = Math.max(1, now - lastTime);
                            const scrollLeft = universeScroll.scrollLeft;
                            const dx = scrollLeft - lastScrollLeft;
                            const velocity = Math.abs(dx / dt);
                            
                            lastScrollLeft = scrollLeft;
                            lastTime = now;
                            
                            const containerCenter = scrollLeft + universeScroll.clientWidth / 2;
                            
                            universeCards.forEach(card => {
                                const cardCenter = card.offsetLeft + card.offsetWidth / 2;
                                const distFromCenter = Math.abs(containerCenter - cardCenter);
                                
                                let blurAmount = (distFromCenter / 150) * (1 + velocity * 2);
                                blurAmount = Math.min(blurAmount, 10); 
                                
                                let rotateY = (cardCenter - containerCenter) / 20; 
                                rotateY = Math.max(-15, Math.min(15, rotateY));
                                
                                gsap.to(card, {
                                    filter: `blur(${blurAmount}px)`,
                                    rotationY: rotateY,
                                    duration: 0.3,
                                    overwrite: 'auto'
                                });
                            });
                            
                            gsap.to('.starry-night', {
                                scale: 1 + velocity * 0.05,
                                opacity: 0.8,
                                duration: 0.3,
                                overwrite: 'auto'
                            });
                            
                            clearTimeout(scrollTimeout);
                            scrollTimeout = setTimeout(() => {
                                universeCards.forEach(card => {
                                    gsap.to(card, {
                                        filter: `blur(0px)`,
                                        rotationY: 0,
                                        duration: 0.5,
                                        overwrite: 'auto'
                                    });
                                });
                                gsap.to('.starry-night', {
                                    scale: 1,
                                    opacity: 0.6,
                                    duration: 0.5,
                                    overwrite: 'auto'
                                });
                            }, 150);
                            hTicking = false;
                        });
                        hTicking = true;
                    }
                });
            }
        }
        
        setTimeout(initAdvancedScrollEffects, 1000);

