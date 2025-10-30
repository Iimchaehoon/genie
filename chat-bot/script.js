/* =========================
   addBotResponse 전역 폴리필 (UI 그대로)
   ========================= */
if (typeof window.addBotResponse !== "function") {
  window.addBotResponse = function (message) {
    console.log('[DEBUG] addBotResponse 함수 내부 시작, 메시지:', message);
    
    try {
      const main =
        document.querySelector("#chat-window main") ||
        document.querySelector("main") ||
        document.body;
      
      console.log('[DEBUG] addBotResponse - main 요소:', main);

      const wrap = document.createElement("div");
      wrap.className = "bot-response";
      console.log('[DEBUG] addBotResponse - wrap 생성:', wrap);
      
      wrap.innerHTML = `
        <img src="./img/icon2.png" alt="지니봇">
        <div>
          <div class="chat-name">지니봇</div>
          <div class="chat-bubble"><p>${message}</p></div>
          <div class="chat-time">${new Date().toLocaleTimeString("ko-KR", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
          })}</div>
        </div>
      `;
      console.log('[DEBUG] addBotResponse - HTML 설정 완료');
      
      main.appendChild(wrap);
      console.log('[DEBUG] addBotResponse - main에 추가 완료');
      
      try { 
        main.scrollTop = main.scrollHeight;
        console.log('[DEBUG] addBotResponse - 스크롤 완료');
      } catch (e) {
        console.warn('[DEBUG] addBotResponse - 스크롤 실패:', e);
      }
      
      console.log('[DEBUG] addBotResponse 함수 정상 종료');
    } catch (err) {
      console.error('[DEBUG] addBotResponse 함수 내부 오류:', err);
      throw err;
    }
  };
}

// 전역 함수로 채팅창 열기
function openChatWindow() {
    console.log('openChatWindow 함수 호출됨!');
    const chatWindow = document.getElementById('chat-window');
    
    if (chatWindow) {
        console.log('채팅창 열기 실행');
        chatWindow.classList.remove('hidden');
        console.log('채팅창 열기 완료');
        try { if (typeof window.genieResetTask === 'function') window.genieResetTask(); } catch {}
        try { if (typeof window.genieEndTask === 'function') window.genieEndTask(); } catch {}
    } else {
        console.error('요소를 찾을 수 없습니다');
    }
}


// 전역 바인딩(인라인 onclick에서 호출 가능하도록)
if (typeof window !== 'undefined') {
    window.openChatWindow = openChatWindow;
}

// 페이지 로드 시 실행
document.addEventListener('DOMContentLoaded', function() {
    console.log('페이지 로드 완료');
    
    // 닫기 버튼 클릭 이벤트
    const closeButton = document.getElementById('close-button');
    const chatWindow = document.getElementById('chat-window');
    
    console.log('채팅 창:', chatWindow);
    
    // 닫기 버튼 클릭 이벤트
    if (closeButton && chatWindow) {
        closeButton.addEventListener('click', function() {
            // 대화창 숨기기
            chatWindow.classList.add('hidden');
        });
    }
    
    // 선택 버튼 이벤트
    const choiceButtons = document.querySelectorAll('.choice-button');
    choiceButtons.forEach(button => {
        button.addEventListener('click', function() {
            const buttonText = this.textContent;
            console.log('선택된 버튼:', buttonText);
            
            if (buttonText === '지니에게 물어보기') {
                handleGenieQuestion();
            } else if (buttonText === '휴가신청서 작성하기') {
                handleLeaveApplication();
            } else if (buttonText === '기능 및 자료 검색하기') {
                handleSearchFunction();
            } else if (buttonText === '오늘 일정 확인하기') {
                handleTodaySchedule();
            }
            // 다른 버튼들의 동작은 향후 추가 가능
        });
    });
    
    // 빠른 전송 유틸: 세부 카테고리 버튼 클릭 시 GPT로 즉시 질의
    function sendQuickQuery(text){
        try { showChatWindow && showChatWindow(); } catch(_) {}
        const input = document.querySelector('.message-input');
        if (!input) return;
        input.value = text;
        try { sendMessage && sendMessage(); } catch(_) {}
    }

    // 지니에게 물어보기 버튼 클릭 처리
    function handleGenieQuestion() {
        try { if (typeof window.genieStartTask === 'function') window.genieStartTask('qna'); } catch {}
        // 사용자 메시지 추가
        addUserMessage('지니에게 물어보기');
        
        // 지니봇 메시지 추가 (약간의 지연 후)
        setTimeout(() => {
            addGenieMessage();
            
            // 새로운 버튼들 추가 (지니봇 메시지 후)
            setTimeout(() => {
                addNewButtons();
            }, 300);
        }, 500);
    }
    
    // 휴가신청서 작성하기 버튼 클릭 처리
    function handleLeaveApplication() {
        try { if (typeof window.genieStartTask === 'function') window.genieStartTask('leave'); } catch {}
        // 사용자 메시지 추가 (기존 UI 유지)
        addUserMessage('휴가신청서 작성하기');

        // 서버에 트리거 전달 → 표준 안내 문구를 서버가 응답
        (async () => {
            try {
                const res = await fetch('/api/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ message: '휴가신청서' })
                });
                const data = await res.json();
                const answer = data && data.answer ? data.answer : '잠시 후 다시 시도해 주세요.';
                if (typeof addBotResponse === 'function') {
                    addBotResponse(answer);
                }
            } catch (e) {
                if (typeof addBotResponse === 'function') {
                    addBotResponse('오류가 발생했습니다. 잠시 후 다시 시도해 주세요.');
                }
            }
        })();
    }
    
    // 오늘 일정 확인하기 버튼 클릭 처리
    function handleTodaySchedule() {
        try { if (typeof window.genieStartTask === 'function') window.genieStartTask('schedule'); } catch {}
        // 사용자 메시지 추가
        addUserMessage('오늘 일정 확인하기');
        
        // 출력 금지: 안내 문구 제거 (일정 없음 시 전용 문구만 출력)
    }
    
    // 사용자 메시지 추가 함수
    function addUserMessage(message) {
        const main = document.querySelector('main');
        const userMessageDiv = document.createElement('div');
        userMessageDiv.className = 'user-message';
        
        const currentTime = new Date().toLocaleTimeString('ko-KR', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
        
        userMessageDiv.innerHTML = `
            <div>
                <div class="chat-bubble">${message}</div>
                <div class="chat-time">${currentTime}</div>
            </div>
        `;
        
        main.appendChild(userMessageDiv);
        
        // 스크롤을 맨 아래로
        main.scrollTop = main.scrollHeight;
    }
    
    // 지니봇 메시지 추가 함수
    function addGenieMessage() {
        const main = document.querySelector('main');
        
        // 기존 지니봇 메시지가 있는지 확인
        let existingGenieMessage = document.querySelector('.genie-message');
        if (existingGenieMessage) {
            return; // 이미 추가되어 있으면 중복 추가하지 않음
        }
        
        const genieMessage = document.createElement('div');
        genieMessage.className = 'chat-profile genie-message';
        
        genieMessage.innerHTML = `
            <img src="./img/icon2.png" alt="지니봇">
            <div>
                <div class="chat-name">지니봇</div>
                <div class="chat-bubble">
                    <p>궁금하신 내용을 자유롭게 적어보세요! 지니봇이 모두 대답해드릴게요!</p>
                </div>
                <div class="chat-time">오후 4:27</div>
            </div>
        `;
        
        main.appendChild(genieMessage);
        
        // 스크롤을 맨 아래로
        main.scrollTop = main.scrollHeight;
    }
    
    // 새로운 버튼들 추가 함수
    function addNewButtons() {
        const main = document.querySelector('main');
        
        // 기존 버튼 컨테이너가 있는지 확인
        let existingNewButtonContainer = document.querySelector('.new-button-container');
        if (existingNewButtonContainer) {
            return; // 이미 추가되어 있으면 중복 추가하지 않음
        }
        
        const newButtonContainer = document.createElement('div');
        newButtonContainer.className = 'new-button-container';
        
        const buttonTexts = [
            '진로·취업 관련',
            '교육과정 관련', 
            '행정업무 관련',
            '기타',
            '돌아가기'
        ];
        
        buttonTexts.forEach(text => {
            const button = document.createElement('button');
            button.className = 'choice-button';
            
            // 돌아가기 버튼에 특별한 클래스 추가
            if (text === '돌아가기') {
                button.classList.add('go-back');
            }
            
            button.textContent = text;
            
            // 버튼 클릭 이벤트 추가
            button.addEventListener('click', function() {
                console.log('새로운 버튼 클릭:', text);
                
                if (text === '돌아가기') {
                    // 초기 챗봇 프로필 영역으로 스크롤 + 작업 종료
                    scrollToInitialProfile();
                    try { if (typeof window.genieEndTask === 'function') window.genieEndTask(); } catch {}
                } else if (text === '진로·취업 관련') {
                    // 진로·취업 관련 버튼 클릭 처리
                    handleCareerEmployment();
                } else if (text === '교육과정 관련') {
                    // 교육과정 관련 버튼 클릭 처리
                    handleEducationCourse();
                } else if (text === '행정업무 관련') {
                    // 행정업무 관련 버튼 클릭 처리
                    handleAdministrativeWork();
                }
                // 여기에 다른 버튼들의 동작 추가 가능
            });
            
            newButtonContainer.appendChild(button);
        });
        
        main.appendChild(newButtonContainer);
        
        // 스크롤을 맨 아래로
        main.scrollTop = main.scrollHeight;
    }
    
    // 챗봇 응답 추가 함수
    function addBotResponse(message) {
        const main = document.querySelector('main');
        const botResponseDiv = document.createElement('div');
        botResponseDiv.className = 'bot-response';
        
        const currentTime = new Date().toLocaleTimeString('ko-KR', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
        
        botResponseDiv.innerHTML = `
            <img src="./img/icon2.png" alt="지니봇">
            <div>
                <div class="chat-name">지니봇</div>
                <div class="chat-bubble">
                    <p>${message}</p>
                </div>
                <div class="chat-time">${currentTime}</div>
            </div>
        `;
        
        main.appendChild(botResponseDiv);
        
        // 스크롤을 맨 아래로
        main.scrollTop = main.scrollHeight;
    }
    
    // 교육과정 관련 세부 버튼들 추가 함수
    function addEducationCourseButtons() {
        const main = document.querySelector('main');
        
        // 기존 교육과정 관련 버튼 컨테이너가 있는지 확인
        let existingEducationCourseContainer = document.querySelector('.education-course-container');
        if (existingEducationCourseContainer) {
            return; // 이미 추가되어 있으면 중복 추가하지 않음
        }
        
        const educationCourseContainer = document.createElement('div');
        educationCourseContainer.className = 'education-course-container';
        
        // 지니봇 메시지 추가
        const genieEducationMessage = document.createElement('div');
        genieEducationMessage.className = 'chat-profile';
        
        genieEducationMessage.innerHTML = `
            <img src="./img/icon2.png" alt="지니봇">
            <div>
                <div class="chat-name">지니봇</div>
                <div class="chat-bubble">
                    <p>교육과정 관련하여 궁금하신 내용이 있으시군요! 궁금하신 내용을 적어주시면 모두 대답해드릴게요.</p>
                </div>
                <div class="chat-time">오후 4:27</div>
            </div>
        `;
        
        const educationCourseButtonTexts = [
            '이번 달 커리큘럼을 알려줘',
            '이번 달 언제 쉬어?',
            '매니저님과 직접 상담하고 싶어',
            '추가 건의사항',
            '돌아가기'
        ];
        
        educationCourseButtonTexts.forEach(text => {
            const button = document.createElement('button');
            button.className = 'choice-button';
            
            // 돌아가기 버튼에 특별한 클래스 추가
            if (text === '돌아가기') {
                button.classList.add('go-back');
            }
            
            button.textContent = text;
            
            // 버튼 클릭 이벤트 추가
            button.addEventListener('click', function() {
                console.log('교육과정 관련 버튼 클릭:', text);
                
                if (text === '돌아가기') {
                    scrollToInitialProfile();
                    try { if (typeof window.genieEndTask === 'function') window.genieEndTask(); } catch {}
                } else if (text === '추가 건의사항') {
                    // 추가 건의사항 버튼 클릭 처리
                    handleSuggestion();
                } else if (text.indexOf('상담') !== -1) {
                    // 매니저 상담 흐름으로 연결
                    if (typeof openConsultFlow === 'function') openConsultFlow();
                } else {
                    // 나머지는 GPT로 즉시 질의
                    sendQuickQuery(text);
                }
                // 여기에 다른 버튼들의 동작 추가 가능
            });
            
            educationCourseContainer.appendChild(button);
        });
        
        main.appendChild(genieEducationMessage);
        main.appendChild(educationCourseContainer);
        
        // 스크롤을 맨 아래로
        main.scrollTop = main.scrollHeight;
    }
    
    // 행정업무 관련 세부 버튼들 추가 함수
    function addAdministrativeWorkButtons() {
        const main = document.querySelector('main');
        
        // 기존 행정업무 관련 버튼 컨테이너가 있는지 확인
        let existingAdministrativeWorkContainer = document.querySelector('.administrative-work-container');
        if (existingAdministrativeWorkContainer) {
            return; // 이미 추가되어 있으면 중복 추가하지 않음
        }
        
        const administrativeWorkContainer = document.createElement('div');
        administrativeWorkContainer.className = 'administrative-work-container';
        
        // 지니봇 메시지 추가
        const genieAdministrativeMessage = document.createElement('div');
        genieAdministrativeMessage.className = 'chat-profile';
        
        genieAdministrativeMessage.innerHTML = `
            <img src="./img/icon2.png" alt="지니봇">
            <div>
                <div class="chat-name">지니봇</div>
                <div class="chat-bubble">
                    <p>행정업무 관련하여 궁금하신 내용이 있으시군요! 궁금하신 내용을 적어주시면 모두 대답해드릴게요.</p>
                </div>
                <div class="chat-time">오후 4:27</div>
            </div>
        `;
        
        const administrativeWorkButtonTexts = [
            '결석 할 경우 필요 서류가 뭐야?',
            '훈련장려금 언제 들어와?',
            '교실이 너무 더워',
            '매니저님과 직접 상담하고 싶어',
            '추가 건의사항',
            '돌아가기'
        ];
        
        administrativeWorkButtonTexts.forEach(text => {
            const button = document.createElement('button');
            button.className = 'choice-button';
            
            // 돌아가기 버튼에 특별한 클래스 추가
            if (text === '돌아가기') {
                button.classList.add('go-back');
            }
            
            button.textContent = text;
            
            // 버튼 클릭 이벤트 추가
            button.addEventListener('click', function() {
                console.log('행정업무 관련 버튼 클릭:', text);
                
                if (text === '돌아가기') {
                    scrollToInitialProfile();
                    try { if (typeof window.genieEndTask === 'function') window.genieEndTask(); } catch {}
                } else if (text === '추가 건의사항') {
                    // 추가 건의사항 버튼 클릭 처리
                    handleSuggestion();
                } else if (text.indexOf('상담') !== -1) {
                    if (typeof openConsultFlow === 'function') openConsultFlow();
                } else {
                    sendQuickQuery(text);
                }
                // 여기에 다른 버튼들의 동작 추가 가능
            });
            
            administrativeWorkContainer.appendChild(button);
        });
        
        main.appendChild(genieAdministrativeMessage);
        main.appendChild(administrativeWorkContainer);
        
        // 스크롤을 맨 아래로
        main.scrollTop = main.scrollHeight;
    }
    
    // 초기 챗봇 프로필 영역으로 스크롤하는 함수
    function scrollToInitialProfile() {
        const main = document.querySelector('main');
        const chatProfile = document.querySelector('.chat-profile');
        
        if (main && chatProfile) {
            // 부드러운 스크롤 애니메이션
            chatProfile.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'start' 
            });
        }
    }
    
    // 진로·취업 관련 버튼 클릭 처리
    function handleCareerEmployment() {
        // 사용자 메시지 추가
        addUserMessage('진로·취업 관련');
        
        // 바로 새로운 버튼들 추가 (약간의 지연 후)
        setTimeout(() => {
            addCareerButtons();
        }, 300);
    }
    
    // 교육과정 관련 버튼 클릭 처리
    function handleEducationCourse() {
        // 사용자 메시지 추가
        addUserMessage('교육과정 관련');
        
        // 바로 새로운 버튼들 추가 (약간의 지연 후)
        setTimeout(() => {
            addEducationCourseButtons();
        }, 300);
    }
    
    // 기능 및 자료 검색하기 버튼 클릭 처리
    function handleSearchFunction() {
        try { if (typeof window.genieStartTask === 'function') window.genieStartTask('search'); } catch {}
        // 사용자 메시지 추가
        addUserMessage('기능 및 자료 검색하기');
        
        // 자료 검색에 필요한 데이터는 미리 불러와 응답 지연을 최소화
        try { loadAcademyData && loadAcademyData().catch(()=>{}); } catch(_) {}

        // 챗봇 응답 추가 (약간의 지연 후)
        setTimeout(() => {
            addBotResponse('학생 관리 시스템 내에서 찾고 싶은 자료가 있으신가요? 예: "바이브코딩 강의자료줘", "이력서 특강 자료", "진로 로드맵" 등 키워드가 포함된 문장을 입력하시면 관련 페이지 링크를 드려요!');
        }, 500);
    }
    
    // 행정업무 관련 버튼 클릭 처리
    function handleAdministrativeWork() {
        // 사용자 메시지 추가
        addUserMessage('행정업무 관련');
        
        // 바로 새로운 버튼들 추가 (약간의 지연 후)
        setTimeout(() => {
            addAdministrativeWorkButtons();
        }, 300);
    }
    
    // 진로·취업 관련 세부 버튼들 추가 함수
    function addCareerButtons() {
        const main = document.querySelector('main');
        
        // 기존 진로·취업 관련 버튼 컨테이너가 있는지 확인
        let existingCareerButtonContainer = document.querySelector('.career-button-container');
        if (existingCareerButtonContainer) {
            return; // 이미 추가되어 있으면 중복 추가하지 않음
        }
        
        const careerButtonContainer = document.createElement('div');
        careerButtonContainer.className = 'career-button-container';
        
        // 지니봇 메시지 추가
        const genieCareerMessage = document.createElement('div');
        genieCareerMessage.className = 'chat-profile';
        
        genieCareerMessage.innerHTML = `
            <img src="./img/icon2.png" alt="지니봇">
            <div>
                <div class="chat-name">지니봇</div>
                <div class="chat-bubble">
                    <p>진로·취업 관련하여 궁금하신 내용이 있으시군요! 궁금하신 내용을 적어주시면 모두 대답해드릴게요.</p>
                </div>
                <div class="chat-time">오후 4:27</div>
            </div>
        `;
        
        const careerButtonTexts = [
            '최신 채용공고 확인해줘.',
            '취업지원 관련 일정 정리해줘.',
            '매니저님과 직접 상담하고 싶어.',
            '추가 건의 사항이 있어.',
            '돌아가기'
        ];
        
        careerButtonTexts.forEach(text => {
            const button = document.createElement('button');
            button.className = 'choice-button';
            
            // 돌아가기 버튼에 특별한 클래스 추가
            if (text === '돌아가기') {
                button.classList.add('go-back');
            }
            
            button.textContent = text;
            
            // 버튼 클릭 이벤트 추가
            button.addEventListener('click', function() {
                console.log('진로·취업 관련 버튼 클릭:', text);
                
                if (text === '돌아가기') {
                    scrollToInitialProfile();
                    try { if (typeof window.genieEndTask === 'function') window.genieEndTask(); } catch {}
                } else if (text === '추가 건의 사항이 있어.') {
                    // 추가 건의 사항이 있어 버튼 클릭 처리
                    handleSuggestion();
                } else if (text.indexOf('상담') !== -1) {
                    if (typeof openConsultFlow === 'function') openConsultFlow();
                } else {
                    sendQuickQuery(text);
                }
                // 여기에 다른 버튼들의 동작 추가 가능
            });
            
            careerButtonContainer.appendChild(button);
        });
        
        main.appendChild(genieCareerMessage);
        main.appendChild(careerButtonContainer);
        
        // 스크롤을 맨 아래로
        main.scrollTop = main.scrollHeight;
    }
    
    // 추가 건의 사항이 있어 버튼 클릭 처리
    function handleSuggestion() {
        // 사용자 메시지 추가
        addUserMessage('추가 건의 사항이 있어');
        
        // 챗봇 응답 바로 추가 (사용자 메시지 직후)
        setTimeout(() => {
            addBotResponse('건의사항을 자유롭게 적어주세요. 욕설과 비방이 포함된 건의사항은 전달되지 않을 수 있습니다.');
            
            // 메시지 입력창 활성화 (지니봇 응답 직후)
            setTimeout(() => {
                activateMessageInput();
            }, 200);
        }, 100);
    }
    
    // 메시지 입력창 활성화 함수
    function activateMessageInput() {
        const messageInput = document.querySelector('.message-input');
        const sendButton = document.querySelector('.send-button');
        
        if (messageInput && sendButton) {
            // 입력창 활성화
            messageInput.disabled = false;
            messageInput.style.opacity = '1';
            messageInput.style.cursor = 'text';
            
            // 전송 버튼 활성화
            sendButton.disabled = false;
            sendButton.style.opacity = '1';
            sendButton.style.cursor = 'pointer';
            
            // 입력창에 포커스
            messageInput.focus();
            
            // 기존 이벤트 리스너 제거 (중복 방지)
            sendButton.removeEventListener('click', handleSuggestionSubmit);
            messageInput.removeEventListener('keypress', handleSuggestionKeyPress);
            
            // 전송 버튼에 특별한 이벤트 리스너 추가 (건의사항 전송용)
            sendButton.addEventListener('click', handleSuggestionSubmit);
            messageInput.addEventListener('keypress', handleSuggestionKeyPress);
        }
    }
    
    // 건의사항 키프레스 이벤트 핸들러
    function handleSuggestionKeyPress(e) {
        if (e.key === 'Enter') {
            handleSuggestionSubmit();
        }
    }
    
    // 휴가신청서용 메시지 입력창 활성화 함수
    function activateLeaveApplicationInput() {
        const messageInput = document.querySelector('.message-input');
        const sendButton = document.querySelector('.send-button');
        
        if (messageInput && sendButton) {
            // 입력창 활성화
            messageInput.disabled = false;
            messageInput.style.opacity = '1';
            messageInput.style.cursor = 'text';
            
            // 전송 버튼 활성화
            sendButton.disabled = false;
            sendButton.style.opacity = '1';
            sendButton.style.cursor = 'pointer';
            
            // 입력창에 포커스
            messageInput.focus();
            
            // 기존 이벤트 리스너 제거 (중복 방지)
            sendButton.removeEventListener('click', handleLeaveApplicationSubmit);
            messageInput.removeEventListener('keypress', handleLeaveApplicationKeyPress);
            
            // 전송 버튼에 특별한 이벤트 리스너 추가 (휴가신청서 전송용)
            sendButton.addEventListener('click', handleLeaveApplicationSubmit);
            messageInput.addEventListener('keypress', handleLeaveApplicationKeyPress);
        }
    }
    
    // 휴가신청서 키프레스 이벤트 핸들러
    function handleLeaveApplicationKeyPress(e) {
        if (e.key === 'Enter') {
            handleLeaveApplicationSubmit();
        }
    }
    
    // 휴가신청서 전송 처리 함수
    function handleLeaveApplicationSubmit() {
        const messageInput = document.querySelector('.message-input');
        const message = messageInput.value.trim();
        
        if (message) {
            // 사용자 메시지 추가
            addUserMessage(message);
            
            // 입력창 비우기
            messageInput.value = '';
            
            // 메시지 입력창 비활성화
            deactivateLeaveApplicationInput();
            
            // 챗봇 응답 추가 (약간의 지연 후)
            setTimeout(() => {
                const fileName = '오타니_PM13기(2025-03).docx';
                const link = `<a href="${fileName}" download>${fileName}</a>`;
                addBotResponse(
                    '휴가신청서(워드)를 <strong>다운로드 폴더</strong>에 저장했습니다.<br>'+
                    `다운로드 링크: ${link}<br>`+
                    '<strong>서명후 제출해주세요 / 홈페이지에서 출결작성클릭후 파일업로드해주세요/출결작성 업로드:</strong> '+
                    '<a href="https://lms.chunjae-it-edu.com/attend/student/new" target="_blank" rel="noopener">https://lms.chunjae-it-edu.com/attend/student/new</a>'
                );
                // 작업 종료 → 메인 선택 표시
                try { if (typeof window.genieEndTask === 'function') window.genieEndTask(); } catch {}
            }, 500);
        }
    }
    
    // 휴가신청서용 메시지 입력창 비활성화 함수
    function deactivateLeaveApplicationInput() {
        const messageInput = document.querySelector('.message-input');
        const sendButton = document.querySelector('.send-button');
        
        if (messageInput && sendButton) {
            // 입력창 비활성화
            messageInput.disabled = true;
            messageInput.style.opacity = '0.5';
            messageInput.style.cursor = 'not-allowed';
            
            // 전송 버튼 비활성화
            sendButton.disabled = true;
            sendButton.style.opacity = '0.5';
            sendButton.style.cursor = 'not-allowed';
            
            // 기존 이벤트 리스너 제거
            sendButton.removeEventListener('click', handleLeaveApplicationSubmit);
            messageInput.removeEventListener('keypress', handleLeaveApplicationKeyPress);
        }
    }
    
    // 휴가신청서 전송 후 추가 버튼들 표시 함수
    function addLeaveApplicationButtons() {
        const main = document.querySelector('main');
        
        // 기존 추가 버튼 컨테이너가 있는지 확인
        let existingLeaveApplicationContainer = document.querySelector('.leave-application-container');
        if (existingLeaveApplicationContainer) {
            return; // 이미 추가되어 있으면 중복 추가하지 않음
        }
        
        const leaveApplicationContainer = document.createElement('div');
        leaveApplicationContainer.className = 'leave-application-container';
        
        const leaveApplicationButtonTexts = [
            '추가로 작성하기',
            '돌아가기'
        ];
        
        leaveApplicationButtonTexts.forEach(text => {
            const button = document.createElement('button');
            button.className = 'choice-button';
            
            // 돌아가기 버튼에 특별한 클래스 추가
            if (text === '돌아가기') {
                button.classList.add('go-back');
            }
            
            button.textContent = text;
            
            // 버튼 클릭 이벤트 추가
            button.addEventListener('click', function() {
                console.log('휴가신청서 후 버튼 클릭:', text);
                
                // 현재 버튼 컨테이너 제거
                leaveApplicationContainer.remove();
                
                if (text === '돌아가기') {
                    // 초기 챗봇 프로필 영역으로 스크롤
                    scrollToInitialProfile();
                } else if (text === '추가로 작성하기') {
                    // 추가로 작성하기 버튼 클릭 처리
                    handleLeaveApplication();
                }
            });
            
            leaveApplicationContainer.appendChild(button);
        });
        
        main.appendChild(leaveApplicationContainer);
        
        // 스크롤을 맨 아래로
        main.scrollTop = main.scrollHeight;
    }
    
    // 건의사항 전송 처리 함수
    function handleSuggestionSubmit() {
        const messageInput = document.querySelector('.message-input');
        const message = messageInput.value.trim();
        
        if (message) {
            // 사용자 메시지 추가
            addUserMessage(message);
            
            // 입력창 비우기
            messageInput.value = '';
            
            // 메시지 입력창 비활성화
            deactivateMessageInput();
            
            // 챗봇 응답 추가 (약간의 지연 후)
            setTimeout(() => {
                addBotResponse('작성해주신 건의사항이 접수되었습니다. 건의해주신 부분에 대한 답변은 빠른 시일내로 메콩이를 통해 전달 될 예정입니다.');
                
                // 추가 버튼들 표시 (약간의 지연 후)
                setTimeout(() => {
                    addPostSuggestionButtons();
                }, 300);
            }, 500);
        }
    }
    
    // 메시지 입력창 비활성화 함수
    function deactivateMessageInput() {
        const messageInput = document.querySelector('.message-input');
        const sendButton = document.querySelector('.send-button');
        
        if (messageInput && sendButton) {
            // 입력창 비활성화
            messageInput.disabled = true;
            messageInput.style.opacity = '0.5';
            messageInput.style.cursor = 'not-allowed';
            
            // 전송 버튼 비활성화
            sendButton.disabled = true;
            sendButton.style.opacity = '0.5';
            sendButton.style.cursor = 'not-allowed';
            
            // 기존 이벤트 리스너 제거
            sendButton.removeEventListener('click', handleSuggestionSubmit);
            messageInput.removeEventListener('keypress', handleSuggestionKeyPress);
        }
    }
    
    // 건의사항 전송 후 추가 버튼들 표시 함수
    function addPostSuggestionButtons() {
        const main = document.querySelector('main');
        
        // 기존 추가 버튼 컨테이너가 있는지 확인
        let existingPostSuggestionContainer = document.querySelector('.post-suggestion-container');
        if (existingPostSuggestionContainer) {
            return; // 이미 추가되어 있으면 중복 추가하지 않음
        }
        
        const postSuggestionContainer = document.createElement('div');
        postSuggestionContainer.className = 'post-suggestion-container';
        
        const postSuggestionButtonTexts = [
            '추가 건의 사항이 있어.',
            '돌아가기'
        ];
        
        postSuggestionButtonTexts.forEach(text => {
            const button = document.createElement('button');
            button.className = 'choice-button';
            
            // 돌아가기 버튼에 특별한 클래스 추가
            if (text === '돌아가기') {
                button.classList.add('go-back');
            }
            
            button.textContent = text;
            
            // 버튼 클릭 이벤트 추가
            button.addEventListener('click', function() {
                console.log('건의사항 후 버튼 클릭:', text);
                
                // 현재 버튼 컨테이너 제거
                postSuggestionContainer.remove();
                
                if (text === '돌아가기') {
                    scrollToInitialProfile();
                    try { if (typeof window.genieEndTask === 'function') window.genieEndTask(); } catch {}
                } else if (text === '추가 건의 사항이 있어.') {
                    // 추가 건의 사항이 있어 버튼 클릭 처리
                    handleSuggestion();
                }
            });
            
            postSuggestionContainer.appendChild(button);
        });
        
        main.appendChild(postSuggestionContainer);
        
        // 스크롤을 맨 아래로
        main.scrollTop = main.scrollHeight;
    }
    
    // 메시지 전송 기능 (향후 확장 가능)
    const messageInput = document.querySelector('.message-input');
    const sendButton = document.querySelector('.send-button');
    
    console.log('[DEBUG] 이벤트 리스너 설정 시작');
    console.log('[DEBUG] messageInput:', messageInput);
    console.log('[DEBUG] sendButton:', sendButton);
    
    if (messageInput && sendButton) {
        // 엔터키로 메시지 전송
        messageInput.addEventListener('keypress', function(e) {
            console.log('[DEBUG] keypress 이벤트 발생, key:', e.key);
            if (e.key === 'Enter') {
                console.log('[DEBUG] Enter 키 감지 - sendMessage 호출');
                sendMessage();
            }
        });
        
        // 전송 버튼 클릭
        sendButton.addEventListener('click', function(e) {
            console.log('[DEBUG] 전송 버튼 클릭 - sendMessage 호출');
            sendMessage();
        });
        
        console.log('[DEBUG] 이벤트 리스너 설정 완료');
    } else {
        console.error('[DEBUG] 이벤트 리스너 설정 실패 - 요소를 찾을 수 없음');
    }
    
    // 욕설 사전 캐시 (한 번만 로드)
    let profanityCache = null;
    const PROF_PATH = "./profanity_ko.json";
    const BLOCK_MSG = "입력하신 내용에 부적절한 표현(욕설·비방 등)이 포함되어 있어 전달이 제한됩니다.\n내용을 수정하신 후 다시 보내주시면 담당자에게 정상적으로 전달해드리겠습니다.";
    
    async function loadProfanityDict() {
        if (profanityCache) return profanityCache;
        try {
            const res = await fetch(PROF_PATH, { cache: "force-cache" });
            profanityCache = await res.json();
            console.log(`[profanity] loaded ${(profanityCache.banned || []).length} words`);
            return profanityCache;
        } catch (e) {
            console.error("[profanity] load failed:", e);
            return { banned: [] };
        }
    }
    
    const normalize = (s = "") =>
        s.toLowerCase().replace(/\s+/g, "").replace(/[^\p{L}\p{N}]+/gu, "");
    
    async function checkProfanity(text) {
        const dict = await loadProfanityDict();
        const banned = dict.banned || [];
        const normalizedText = normalize(text);
        console.log('[DEBUG] 정규화된 입력 텍스트:', normalizedText);
        
        // 매칭되는 욕설 단어 찾기
        for (const w of banned) {
            const normalizedBanned = normalize(w || "");
            
            // 정규화된 욕설 단어가 빈 문자열이거나 너무 짧으면 건너뛰기
            if (!normalizedBanned || normalizedBanned.length < 2) {
                continue;
            }
            
            if (normalizedText.includes(normalizedBanned)) {
                console.log('[DEBUG] 매칭된 욕설 단어:', w, '-> 정규화:', normalizedBanned);
                return true;
            }
        }
        return false;
    }

    // 전송 중 플래그 (중복 전송 방지)
    let isSending = false;
    
    // 메시지 전송 함수 (GPT 연결)
    async function sendMessage() {
        console.log('[DEBUG] sendMessage 함수 시작');
        
        // 이미 전송 중이면 무시
        if (isSending) {
            console.log('[DEBUG] 이미 전송 중 - 무시');
            return;
        }
        
        isSending = true;
        console.log('[DEBUG] 전송 플래그 설정');
        
        try {
            const messageInput = document.querySelector('.message-input');
            const main = document.querySelector('main');
            console.log('[DEBUG] messageInput:', messageInput);
            console.log('[DEBUG] main:', main);
            
            if (!messageInput || !main) {
                console.error('[DEBUG] messageInput 또는 main을 찾을 수 없음!');
                isSending = false;
                return;
            }

            const message = messageInput.value.trim();
            console.log('[DEBUG] 입력된 메시지:', message);
            
            if (!message) {
                console.log('[DEBUG] 메시지가 비어있어서 종료');
                isSending = false;
                return;
            }

            // 욕설 필터 체크
            console.log('[DEBUG] 욕설 필터 체크 시작');
            try {
                const hasBanned = await checkProfanity(message);
                console.log('[DEBUG] 욕설 감지 결과:', hasBanned);
                
                if (hasBanned) {
                    console.log('[PROFANITY] 욕설 감지, 차단');
                    messageInput.value = '';
                    isSending = false;
                    
                    alert('입력하신 내용에 부적절한 표현(욕설·비방 등)이 포함되어 있어 전달이 제한됩니다.\n내용을 수정하신 후 다시 보내주시면 담당자에게 정상적으로 전달해드리겠습니다.');
                    
                    console.log('[PROFANITY] 차단 완료');
                    return;
                }
                console.log('[DEBUG] 욕설 없음 - 정상 처리 계속');
            } catch (e) {
                console.error("[DEBUG] 욕설 체크 중 오류:", e);
                console.warn("[profanity] check failed:", e);
                isSending = false;
                return;
            }

        // 1) 사용자 버블 추가 (기존 UI 스타일 그대로)
        console.log('[DEBUG] 사용자 메시지 추가 시작');
        console.log('[DEBUG] addUserMessage 함수 존재?', typeof addUserMessage === 'function');
        
        // 재사용: addUserMessage는 파일 내에 이미 정의되어 있음
        if (typeof addUserMessage === 'function') {
            console.log('[DEBUG] addUserMessage 함수 호출');
            addUserMessage(message);
        } else {
            // 혹시 몰라서 최소 폴백
            console.log('[DEBUG] addUserMessage 없음 - 직접 DOM 추가');
            const userMessageDiv = document.createElement('div');
            userMessageDiv.className = 'user-message';
            const currentTime = new Date().toLocaleTimeString('ko-KR', { hour:'2-digit', minute:'2-digit', hour12:true });
            userMessageDiv.innerHTML = `
              <div>
                <div class="chat-bubble">${message}</div>
                <div class="chat-time">${currentTime}</div>
              </div>
            `;
            main.appendChild(userMessageDiv);
            main.scrollTop = main.scrollHeight;
        }

        // 2) 입력창 초기화
        console.log('[DEBUG] 입력창 초기화');
        messageInput.value = '';

        // 3) 서버 호출 전에 학원 데이터 매핑 시도 (페이지/Q&A)
        console.log('[DEBUG] 학원 데이터 매핑 시도');
        try {
            await loadAcademyData();
            // (1) 페이지 링크 우선 응답
            const pageAns = findPageLink(message);
            if (pageAns) {
                console.log('[DEBUG] 페이지 링크 매칭됨:', pageAns);
                if (typeof addBotResponse === 'function') {
                    addBotResponse(`요청하신 자료는 ${pageAns} 에서 확인할 수 있어요.`);
                }
                try { if (typeof window.genieEndTask === 'function') window.genieEndTask(); } catch {}
                isSending = false;
                console.log('[DEBUG] 전송 플래그 해제 (페이지 링크 매칭)');
                return;
            }
            // (2) Q&A 매칭 응답
            const qnaAns = findQnaAnswer(message);
            if (qnaAns) {
                console.log('[DEBUG] QnA 매칭됨:', qnaAns);
                if (typeof addBotResponse === 'function') addBotResponse(qnaAns);
                try { if (typeof window.genieEndTask === 'function') window.genieEndTask(); } catch {}
                isSending = false;
                console.log('[DEBUG] 전송 플래그 해제 (QnA 매칭)');
                return;
            }
            console.log('[DEBUG] 학원 데이터 매칭 없음 - 서버 호출 진행');
        } catch(e) {
            console.warn('[DEBUG] 데이터 매칭 오류:', e);
            console.warn('data match skipped', e);
        }

        // 4) 서버에 /api/chat 호출 → GPT 응답 받아서 봇 버블 추가
        console.log('[DEBUG] 서버 API 호출 시작');
        (async () => {
            try {
                console.log('[DEBUG] fetch 호출 중...');
                const res = await fetch('/api/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ message })
                });
                console.log('[DEBUG] 서버 응답:', res.status);
                
                const data = await res.json();
                console.log('[DEBUG] 서버 데이터:', data);

                const answer = data && data.answer ? data.answer : '답변을 가져오지 못했습니다.';
                console.log('[DEBUG] 최종 답변:', answer);

                // 재사용: addBotResponse는 파일 내에 이미 정의되어 있음
                if (typeof addBotResponse === 'function') {
                    console.log('[DEBUG] addBotResponse 함수로 답변 추가');
                    addBotResponse(answer);
                    // 다운로드 완료 안내 등 특정 키워드 포함 시 작업 종료 처리
                    try {
                      if (/다운로드\s*폴더/.test(answer) || /\.docx/.test(answer)) {
                        if (typeof window.genieEndTask === 'function') window.genieEndTask();
                      }
                    } catch(_) {}
                } else {
                    // 폴백
                    console.log('[DEBUG] addBotResponse 없음 - 직접 DOM 추가');
                    const botDiv = document.createElement('div');
                    botDiv.className = 'bot-response';
                    const currentTime = new Date().toLocaleTimeString('ko-KR', { hour:'2-digit', minute:'2-digit', hour12:true });
                    botDiv.innerHTML = `
                      <img src="./img/icon2.png" alt="지니봇">
                      <div>
                        <div class="chat-name">지니봇</div>
                        <div class="chat-bubble"><p>${answer}</p></div>
                        <div class="chat-time">${currentTime}</div>
                      </div>
                    `;
                    main.appendChild(botDiv);
                    main.scrollTop = main.scrollHeight;
                }

            } catch (e) {
                console.error('[DEBUG] 서버 호출 중 오류:', e);
                if (typeof addBotResponse === 'function') {
                    addBotResponse('오류가 발생했습니다. 잠시 후 다시 시도해 주세요.');
                }
            } finally {
                isSending = false;
                console.log('[DEBUG] 전송 플래그 해제 (서버 호출 완료)');
            }
        })();
        console.log('[DEBUG] sendMessage 함수 종료 (비동기 호출 시작됨)');
        
        } catch (err) {
            console.error('[DEBUG] sendMessage 전체 오류:', err);
            isSending = false;
        }
    }
    
    // 네비게이션 버튼 이벤트
    const navButtons = document.querySelectorAll('.nav-button');
    navButtons.forEach(button => {
        button.addEventListener('click', function() {
            const tabText = this.querySelector('.nav-text').textContent;
            
            // 모든 버튼에서 active 클래스 제거
            navButtons.forEach(btn => btn.classList.remove('active'));
            
            // 클릭된 버튼에 active 클래스 추가
            this.classList.add('active');
            
            // 탭 전환 처리
            if (tabText === '대화') {
                showChatHistory();
            } else if (tabText === '홈') {
                showChatWindow();
            } else if (tabText === '설정') {
                showSettings();
            }
            
            console.log('선택된 탭:', tabText);
        });
    });
    
    // 채팅 기록 화면 표시
    function showChatHistory() {
        const chatWindow = document.getElementById('chat-window');
        const chatHistoryWindow = document.getElementById('chat-history-window');
        const settingsWindow = document.getElementById('settings-window');
        
        if (chatWindow && chatHistoryWindow && settingsWindow) {
            chatWindow.classList.add('hidden');
            settingsWindow.classList.add('hidden');
            chatHistoryWindow.classList.remove('hidden');
        }
    }
    
    // 채팅 창 표시
    function showChatWindow() {
        const chatWindow = document.getElementById('chat-window');
        const chatHistoryWindow = document.getElementById('chat-history-window');
        const settingsWindow = document.getElementById('settings-window');
        
        if (chatWindow && chatHistoryWindow && settingsWindow) {
            chatHistoryWindow.classList.add('hidden');
            settingsWindow.classList.add('hidden');
            chatWindow.classList.remove('hidden');
        }
    }
    
    // 설정 화면 표시
    function showSettings() {
        const chatWindow = document.getElementById('chat-window');
        const chatHistoryWindow = document.getElementById('chat-history-window');
        const settingsWindow = document.getElementById('settings-window');
        
        if (chatWindow && chatHistoryWindow && settingsWindow) {
            chatWindow.classList.add('hidden');
            chatHistoryWindow.classList.add('hidden');
            settingsWindow.classList.remove('hidden');
        }
    }
    
    // 새 문의하기 버튼 이벤트
    const newInquiryButton = document.querySelector('.new-inquiry-button');
    if (newInquiryButton) {
        newInquiryButton.addEventListener('click', function() {
            showChatWindow();
            
            // 홈 탭 활성화
            const navButtons = document.querySelectorAll('.nav-button');
            navButtons.forEach(btn => btn.classList.remove('active'));
            const homeButton = Array.from(navButtons).find(btn => 
                btn.querySelector('.nav-text').textContent === '홈'
            );
            if (homeButton) {
                homeButton.classList.add('active');
            }
        });
    }
    
    // 채팅 기록 화면 닫기 버튼 이벤트
    const closeHistoryButton = document.getElementById('close-history-button');
    
    if (closeHistoryButton) {
        closeHistoryButton.addEventListener('click', function() {
            const chatHistoryWindow = document.getElementById('chat-history-window');
            if (chatHistoryWindow) {
                chatHistoryWindow.classList.add('hidden');
            }
        });
    }
    
    // 토글 스위치 이벤트
    const toggleSwitches = document.querySelectorAll('.toggle-switch');
    toggleSwitches.forEach(toggle => {
        toggle.addEventListener('click', function() {
            this.classList.toggle('active');
            console.log('토글 스위치 상태:', this.classList.contains('active') ? 'ON' : 'OFF');
        });
    });
    
    // 설정 화면 닫기 버튼 이벤트
    const closeSettingsButton = document.getElementById('close-settings-button');
    
    if (closeSettingsButton) {
        closeSettingsButton.addEventListener('click', function() {
            const settingsWindow = document.getElementById('settings-window');
            if (settingsWindow) {
                settingsWindow.classList.add('hidden');
            }
        });
    }

    // 전역 노출: 인라인 메인 메뉴에서 호출 가능하도록 바인딩
    try {
        if (typeof window !== 'undefined') {
            window.handleGenieQuestion = handleGenieQuestion;
            window.handleLeaveApplication = handleLeaveApplication;
            window.handleSearchFunction = handleSearchFunction;
            window.handleTodaySchedule = handleTodaySchedule;
        }
    } catch(_) {}
});

// --- ADD: 데이터 캐시 ---
let __QNA = null;      // [{question, answer, ...}] 구조 평탄화 예정
let __PAGES = [];      // [{page, url}]

// --- ADD: 데이터 로딩 ---
async function loadAcademyData() {
  if (!__QNA) {
    const r1 = await fetch('/api/data/qna');
    __QNA = await r1.json();
  }
  if (!__PAGES.length) {
    const r2 = await fetch('/api/data/notices');
    const j = await r2.json();
    __PAGES = (j.items || []).map(x => ({
      page: (x.page || '').trim(),
      url:  (x.url  || '').trim()
    }));
  }
}

// --- ADD: 정규화/매칭 ---
function norm(s) {
  return (s || '').toLowerCase().replace(/\s+/g, '').replace(/[^\w가-힣]/g, '');
}
function simpleIncludes(q, t) { return norm(t).includes(norm(q)); }

function makeLink(url, text) {
  const t = text || url;
  const through = `/go?url=${encodeURIComponent(url)}`; // 로그인 필요 시 브릿지 경유
  return `<a href="${through}" target="_blank" rel="noopener noreferrer">${t}</a>`;
}

function findQnaAnswer(userMsg) {
  const buckets = Object.values(__QNA || {});
  const flat = buckets.flatMap(arr => arr).filter(Boolean);
  const msg = norm(userMsg);

  let best = flat.find(x => simpleIncludes(x.question, userMsg));
  if (!best) best = flat.find(x => norm(x.question).includes(msg));
  if (!best) {
    const toks = msg.split(/(,|\.|;|·|과|및|그리고)/g).filter(w=>w && w.length>=2);
    best = flat.find(x => toks.some(k => norm(x.question).includes(k)));
  }
  return best ? best.answer : null;
}

function findPageLink(userMsg) {
  const p = __PAGES.find(row => simpleIncludes(row.page, userMsg));
  return p ? makeLink(p.url, `${p.page} 바로가기`) : null;
}

// --- ADD: 상담신청 버튼/흐름/저장 ---
function ensureConsultButton() {
  const bc = document.querySelector('.button-container');
  if (!bc || bc.querySelector('[data-consult-btn]')) return;
  const btn = document.createElement('button');
  btn.className = 'choice-button';
  btn.setAttribute('data-consult-btn','1');
  btn.textContent = '상담신청(매니저님)';
  btn.addEventListener('click', openConsultFlow);
  bc.appendChild(btn);
}
document.addEventListener('DOMContentLoaded', ensureConsultButton);

const STORAGE_KEY_SUGGEST = 'suggestions';
function saveSuggestion(item){
  const arr = JSON.parse(localStorage.getItem(STORAGE_KEY_SUGGEST) || '[]');
  arr.unshift(item);
  localStorage.setItem(STORAGE_KEY_SUGGEST, JSON.stringify(arr));
}
function loadSuggestions(){
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY_SUGGEST) || '[]'); }
  catch(_) { return []; }
}

function openConsultFlow(){
  try { if (typeof window.genieStartTask === 'function') window.genieStartTask('consult'); } catch {}
  if (typeof addUserMessage === 'function') addUserMessage('상담신청(매니저님)');
  const main = document.querySelector('main');
  const wrap = document.createElement('div');
  wrap.className = 'new-button-container';
  ;['진로·취업','교육과정','행정업무','기타','돌아가기'].forEach(label=>{
    const b = document.createElement('button');
    b.className = 'choice-button';
    if (label==='돌아가기') b.classList.add('go-back');
    b.textContent = label;
    b.addEventListener('click',()=>{
      if (label==='돌아가기'){ scrollToInitialProfile(); return; }
      askDateThenContent(label);
      wrap.remove();
    });
    wrap.appendChild(b);
  });
  main.appendChild(wrap);
  main.scrollTop = main.scrollHeight;
}

function askDateThenContent(category){
  const main = document.querySelector('main');
  const dateBox = document.createElement('div');
  dateBox.className = 'bot-response';
  dateBox.innerHTML = `
    <img src="./img/icon2.png" alt="지니봇">
    <div>
      <div class="chat-name">지니봇</div>
      <div class="chat-bubble">
        <p>상담/건의 희망 날짜를 선택해주세요.</p>
        <p><input type="date" class="consult-date"/></p>
      </div>
      <div class="chat-time">${new Date().toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit',hour12:true})}</div>
    </div>`;
  main.appendChild(dateBox);

  const formBox = document.createElement('div');
  formBox.className = 'bot-response';
  formBox.innerHTML = `
    <img src="./img/icon2.png" alt="지니봇">
    <div>
      <div class="chat-name">지니봇</div>
      <div class="chat-bubble">
        <p>상세 내용을 입력해주세요.</p>
        <textarea class="consult-text" rows="4" style="width:80%;"></textarea>
        <div style="margin-top:8px;display:flex;gap:8px;justify-content:flex-end;">
          <button class="choice-button consult-submit">제출</button>
          <button class="choice-button go-back consult-cancel">취소</button>
        </div>
      </div>
      <div class="chat-time">${new Date().toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit',hour12:true})}</div>
    </div>`;
  main.appendChild(formBox);
  main.scrollTop = main.scrollHeight;

  formBox.querySelector('.consult-cancel').addEventListener('click', ()=>{
    formBox.remove(); dateBox.remove(); scrollToInitialProfile();
  });

  formBox.querySelector('.consult-submit').addEventListener('click', ()=>{
    const when = (dateBox.querySelector('.consult-date') || {}).value || '';
    const text = (formBox.querySelector('.consult-text') || {}).value.trim();
    if (!when || !text){ if (typeof addBotResponse==='function') addBotResponse('날짜와 내용을 모두 입력해주세요.'); return; }
    const item = {
      id: String(Date.now()),
      category,
      scheduledDate: when || '',
      content: text || '',
      status: '처리중',
      createdAt: new Date().toISOString()
    };
    saveSuggestion(item);
    try { onSuggestionSubmitSuccess(); } catch {}
    try { onSuggestionSubmitSuccess(); } catch {}
    if (typeof addBotResponse==='function') addBotResponse('건의가 접수되었어요. 확인 후 “건의함”에 표시됩니다.');
    dateBox.remove(); formBox.remove();
    renderSuggestionList();
    try { if (typeof window.genieEndTask === 'function') window.genieEndTask(); } catch {}
  });
}

function renameHistoryToSuggestion(){
  document.querySelectorAll('.nav-button .nav-text').forEach(el=>{
    if (el.textContent.trim()==='대화') el.textContent = '건의함';
  });
  const title = document.querySelector('#chat-history-window .chat-history-title');
  if (title) title.textContent = '건의함';
}
document.addEventListener('DOMContentLoaded', renameHistoryToSuggestion);

// 선택된 카드 ID 보관
const selectedIds = new Set();

/* =========================
   Toast (Singleton + Dedup)
   위치: 챗봇 입력창 위 중앙
   ========================= */
function ensureToastHost() {
  // 가능한 한 #chat-window 내부에 붙여 입력창(footer) 위에 보이도록 함
  const chatWin = document.querySelector('#chat-window');
  const footer = chatWin?.querySelector('footer');

  let host = document.querySelector('#genie-toast-host');
  if (!host) {
    host = document.createElement('div');
    host.id = 'genie-toast-host';

    // 공통 스타일
    host.style.display = 'flex';
    host.style.gap = '8px';
    host.style.pointerEvents = 'none';

    // 우선 #chat-window 내부에 붙임
    if (chatWin) {
      host.style.position = 'absolute';
      host.style.left = '50%';
      host.style.transform = 'translateX(-50%)';
      // 입력창(footer) 위에 뜨도록 여백: footer 높이(대략 64~72px) + 약간의 간격
      host.style.bottom = '84px';
      host.style.zIndex = '2147483647'; // 창 내부 최상단
      chatWin.appendChild(host);
    } else {
      // 폴백: 전체 문서 하단 중앙
      host.style.position = 'fixed';
      host.style.left = '50%';
      host.style.bottom = '24px';
      host.style.transform = 'translateX(-50%)';
      host.style.zIndex = '9999';
      document.body.appendChild(host);
    }
  } else {
    // host가 body에 있는데 chat-window가 열렸다면 위치를 chat-window로 옮김
    const chatWin = document.querySelector('#chat-window');
    if (chatWin && host.parentElement !== chatWin) {
      host.remove();
      host = document.createElement('div');
      host.id = 'genie-toast-host';
      host.style.display = 'flex';
      host.style.gap = '8px';
      host.style.pointerEvents = 'none';
      host.style.position = 'absolute';
      host.style.left = '50%';
      host.style.transform = 'translateX(-50%)';
      host.style.bottom = '84px';
      host.style.zIndex = '2147483647';
      chatWin.appendChild(host);
    }
  }

  // footer가 있으면 bottom 오프셋을 footer 높이에 맞춰 보정 (열고 닫힘/반응형 대비)
  if (chatWin && footer) {
    const footerH = footer.getBoundingClientRect().height || 64;
    // footer 바로 위 + 12px
    host.style.bottom = `${footerH + 12}px`;
  }

  return host;
}

/**
 * 단일 토스트만 유지 + 1.2초 이내 동일 메시지 중복 무시
 * 위치는 ensureToastHost에서 관리
 */
function showToast(message, ms = 2200) {
  const host = ensureToastHost();

  // 전역 상태
  if (!window.__genieToastState) {
    window.__genieToastState = { lastMsg: '', lastAt: 0, node: null, timer: null };
  }
  const S = window.__genieToastState;
  const now = Date.now();

  // 같은 메시지 중복 방지 (1.2초)
  if (S.lastMsg === message && now - S.lastAt < 1200) return;

  S.lastMsg = message;
  S.lastAt = now;

  // 기존 토스트 제거 → 항상 1개만 유지
  if (S.timer) {
    clearTimeout(S.timer);
    S.timer = null;
  }
  if (S.node && S.node.parentNode) {
    S.node.remove();
  }

  // 노드 생성
  const node = document.createElement('div');
  node.className = 'genie-toast';
  node.setAttribute('role', 'status');
  node.setAttribute('aria-live', 'polite');
  node.style.background = 'rgba(34,34,34,0.92)';
  node.style.color = '#fff';
  node.style.padding = '10px 14px';
  node.style.borderRadius = '10px';
  node.style.fontSize = '13px';
  node.style.boxShadow = '0 6px 18px rgba(0,0,0,0.25)';
  node.style.pointerEvents = 'auto';
  node.style.transition = 'opacity .15s ease, transform .15s ease';
  node.style.opacity = '0';
  node.style.transform = 'translateY(6px)';
  node.textContent = message;

  host.appendChild(node);
  S.node = node;

  // 페이드 인
  requestAnimationFrame(() => {
    node.style.opacity = '1';
    node.style.transform = 'translateY(0)';
  });

  // 자동 사라짐
  S.timer = setTimeout(() => {
    node.style.opacity = '0';
    node.style.transform = 'translateY(6px)';
    setTimeout(() => {
      if (node.parentNode) node.remove();
      if (S.node === node) {
        S.node = null;
        S.timer = null;
      }
    }, 180);
  }, ms);
}

/* =========================
   저장 키
   ========================= */
const GENIE_SUGGESTIONS_KEY = 'genie_suggestions_v1';
const GENIE_SELECTED_ID_KEY = 'genie_selected_suggestion_id'; // 단일 선택 호환 키
const GENIE_SELECTED_IDS_KEY = 'genie_selected_suggestion_ids'; // 다중 선택 유지

/* 안전 JSON */
function safeLoad(key, fallback) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
  catch { return fallback; }
}
function safeSave(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

/* =========================
   제출 성공 시 토스트
   ========================= */
function onSuggestionSubmitSuccess() {
  showToast('제출 완료되셨어요! 건의함에서 확인해주세요!');
}

/* =========================
   건의함 선택/해제(토글) + 유지
   ========================= */
function applySuggestionSelectionBehavior(listRoot) {
  if (!listRoot) return;

  const saved = safeLoad(GENIE_SELECTED_IDS_KEY, []);
  const savedSet = new Set(Array.isArray(saved) ? saved : []);

  // 초기 UI 반영
  listRoot.querySelectorAll('.suggestion-card').forEach(card => {
    const cid = card.dataset.id;
    const btn = card.querySelector('.select-btn, .select-pill');
    const active = savedSet.has(cid);
    if (active) card.classList.add('is-selected'); else card.classList.remove('is-selected');
    if (btn) {
      btn.classList.toggle('selected', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      if (btn.classList.contains('select-btn')) {
        btn.textContent = active ? '선택됨' : '선택';
      }
    }
  });

  const persist = () => {
    safeSave(GENIE_SELECTED_IDS_KEY, Array.from(selectedIds));
    // 단일 호환 키도 최신 하나로 유지(옵션)
    const last = Array.from(selectedIds)[selectedIds.size - 1] || null;
    if (last) localStorage.setItem(GENIE_SELECTED_ID_KEY, last); else localStorage.removeItem(GENIE_SELECTED_ID_KEY);
  };

  // 카드 클릭시 pill 클릭 위임(중복 토글 방지 위해 버튼 제외)
  listRoot.querySelectorAll('.suggestion-card').forEach(card => {
    if (card.__genieCardBound) return;
    card.__genieCardBound = true;
    card.addEventListener('click', (e) => {
      if (e.target.closest('.select-btn, .select-pill')) return;
      const btn = card.querySelector('.select-btn, .select-pill');
      if (btn) {
        btn.click();
        const id = card.dataset.id;
        const nowActive = selectedIds.has(id);
        showToast(nowActive ? '해당 상담신청이 선택되었습니다.' : '선택이 해제되었습니다.');
        persist();
      }
    });
  });
}

function formatYMD(isoOrYmd) {
  if (!isoOrYmd) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(isoOrYmd)) return isoOrYmd;
  const d = new Date(isoOrYmd);
  if (isNaN(d)) return isoOrYmd;
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function ensureFloatingTrash() {
  const container = document.querySelector('#chat-history-window .chat-history-main');
  if (!container) return;
  if (!document.querySelector('.floating-trash')) {
    const btn = document.createElement('button');
    btn.className = 'floating-trash';
    btn.title = '선택 항목 삭제';
    btn.innerHTML = `
      <svg viewBox="0 0 24 24" class="trash-icon" aria-hidden="true">
        <path d="M9 3h6l1 2h5v2H3V5h5l1-2zm1 7h2v8h-2v-8zm4 0h2v8h-2v-8zM7 10h2v8H7v-8z"/>
      </svg>
    `;
    btn.addEventListener('click', deleteSelectedSuggestions);
    container.appendChild(btn);
  }
}

function updateFloatingTrashVisibility() {
  const btn = document.querySelector('.floating-trash');
  if (!btn) return;
  btn.style.display = selectedIds.size > 0 ? 'flex' : 'none';
}

function deleteSelectedSuggestions() {
  if (selectedIds.size === 0) return;
  const suggestions = JSON.parse(localStorage.getItem('suggestions') || '[]');
  const keep = suggestions.filter(item => !selectedIds.has(item.id));
  localStorage.setItem('suggestions', JSON.stringify(keep));
  selectedIds.clear();
  renderSuggestionList();
}

function renderSuggestionList(){
  const wrap = document.getElementById('suggestion-list');
  if (!wrap) return;
  wrap.innerHTML = '';

  const suggestions = JSON.parse(localStorage.getItem('suggestions') || '[]');
  if (!suggestions.length) {
    wrap.innerHTML = `
      <div class="chat-history-item empty">
        <div class="chat-history-avatar">
          <img src="/img/icon2.png" alt="천재IT교육센터">
        </div>
        <div class="chat-history-content">
          <div class="chat-history-header">
            <span class="chat-history-sender">지니봇</span>
          </div>
          <div class="chat-history-message">아직 접수된 건의가 없습니다.</div>
        </div>
      </div>`;
    updateFloatingTrashVisibility();
    return;
  }

  suggestions.forEach(item => {
    const id = item.id;
    const createdAt = item.createdAt || (item.dt ? new Date(item.dt).toISOString() : '');
    const scheduled = item.scheduledDate || item.when || item.date || item.dateWant || item.selectedDate || '';
    const li = document.createElement('div');
    li.className = 'chat-history-item suggestion-card';
    li.dataset.id = id;

    li.innerHTML = `
      <div class="chat-history-avatar">
        <img src="/img/icon2.png" alt="천재IT교육센터">
      </div>
      <div class="chat-history-content">
        <div class="chat-history-header">
          <span class="chat-history-sender">${item.category || '건의함'}</span>
          <span class="chat-history-time">${createdAt ? new Date(createdAt).toLocaleString('ko-KR') : ''}</span>
          <span class="status-badge">처리중</span>
        </div>

        <div class="chat-history-message">
          <div class="subtitle">상담일: <b>${formatYMD(scheduled)}</b></div>
        </div>

        <div class="select-row">
          <button class="select-pill select-btn" type="button" aria-pressed="false">선택</button>
        </div>
      </div>
    `;

    const pill = li.querySelector('.select-pill');
    pill.addEventListener('click', () => {
      const isSelected = selectedIds.has(id);
      if (isSelected) {
        selectedIds.delete(id);
        pill.classList.remove('selected');
        pill.setAttribute('aria-pressed', 'false');
      } else {
        selectedIds.add(id);
        pill.classList.add('selected');
        pill.setAttribute('aria-pressed', 'true');
      }
      updateFloatingTrashVisibility();
      try { localStorage.setItem('genie_selected_suggestion_ids', JSON.stringify(Array.from(selectedIds))); } catch {}
    });

    wrap.appendChild(li);
  });

  updateFloatingTrashVisibility();
  try { applySuggestionSelectionBehavior(wrap); } catch {}
}
document.addEventListener('DOMContentLoaded', () => { ensureFloatingTrash(); renderSuggestionList(); });

/* =========================================================
   캘린더 일정 조회 (오늘/특정일) - Bold 강조 + 오늘 무일정 안내 멘트
   ========================================================= */
(function () {
  // 시간 표시 (오전/오후 hh:mm)
  function fmtKTime(d = new Date()) {
    const h = d.getHours();
    const m = d.getMinutes().toString().padStart(2, '0');
    const ap = h < 12 ? '오전' : '오후';
    const hh = (h % 12 || 12).toString().padStart(2, '0');
    return `${ap} ${hh}:${m}`;
  }

  // XSS 방지용
  function escapeHtml(s) {
    return (s || '').replace(/[&<>"]/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
  }

  // 달력의 "2025년 10월" → {year: 2025, month: 10}
  function getCalendarYearMonth() {
    const label = document.querySelector('.calendar-month')?.textContent || '';
    const m = label.match(/(\d{4})\s*년\s*(\d{1,2})\s*월/);
    if (!m) return null;
    return { year: parseInt(m[1], 10), month: parseInt(m[2], 10) };
  }

  // 현재 월에서 특정 일(dayNum)의 셀 찾기 (.other-month 제외)
  function findDayCell(dayNum) {
    const days = Array.from(document.querySelectorAll('.calendar-days .calendar-day'));
    for (const d of days) {
      if (d.classList.contains('other-month')) continue;
      const num = d.querySelector('.day-number')?.textContent?.trim();
      if (num && parseInt(num, 10) === dayNum) return d;
    }
    return null;
  }

  // 특정 일(dayNum)의 이벤트 수집
  function collectEventsFor(dayNum) {
    const ym = getCalendarYearMonth();
    if (!ym) return { events: [], cell: null };
    const cell = findDayCell(dayNum);
    if (!cell) return { events: [], cell: null };
    const events = Array.from(cell.querySelectorAll('.day-event'))
      .map(el => el.textContent.trim())
      .filter(Boolean);
    return { events, cell };
  }

  // 지니봇 말풍선 추가
  function appendBotBubble(html) {
    const main = document.querySelector('#chat-window main');
    if (!main) return;
    const wrap = document.createElement('div');
    wrap.className = 'chat-profile';
    wrap.innerHTML = `
      <img src="/img/icon2.png" alt="지니봇">
      <div>
        <div class="chat-name">지니봇</div>
        <div class="chat-bubble">${html}</div>
        <div class="chat-time">${fmtKTime()}</div>
      </div>`;
    main.appendChild(wrap);
    main.scrollTop = main.scrollHeight;
  }

  // 일정 표시 (isToday: 오늘 여부)
  function showSchedule(day, isToday = false) {
    const { events, cell } = collectEventsFor(day);

    // 오늘 + (셀 없음 또는 이벤트 0) → 지정된 안내 멘트
    if (isToday && (!cell || events.length === 0)) {
      appendBotBubble(
        `<p>오늘은 일정이 없습니다 궁금한 날짜를 입력해주시면 일정을 말씀드리겠습니다</p>`
      );
      try { if (typeof window.genieEndTask === 'function') window.genieEndTask(); } catch {}
      return;
    }

    // 특정일인데 셀 자체가 없으면(현재 달 아님 등)
    if (!cell) {
      appendBotBubble(`<p>${day}일에 해당하는 일정을 찾을 수 없습니다.</p>`);
      try { if (typeof window.genieEndTask === 'function') window.genieEndTask(); } catch {}
      return;
    }

    // 이벤트 없음
    if (events.length === 0) {
      appendBotBubble(`<p>${isToday ? '오늘' : `${day}일`} 등록된 일정이 없습니다.</p>`);
      try { if (typeof window.genieEndTask === 'function') window.genieEndTask(); } catch {}
      return;
    }

    // 이벤트 있음 → Bold 처리 (빨간색 금지)
    const list = events.map(t => `• <strong>${escapeHtml(t)}</strong>`).join('<br>');
    const title = isToday ? '오늘의 일정 요약' : `${day}일 일정 요약`;
    appendBotBubble(`<p><span class="bold">${title}</span><br>${list}</p>`);
    try { if (typeof window.genieEndTask === 'function') window.genieEndTask(); } catch {}
  }

  // 버튼: "오늘 일정 확인하기"
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.choice-button');
    if (!btn) return;
    if (btn.textContent.trim() === '오늘 일정 확인하기') {
      const now = new Date();
      showSchedule(now.getDate(), true);
    }
  });

  // 입력창: "10월 15일", "10월 15일 일정", "15일", "15일 일정" 등
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const input = document.querySelector('.message-input');
    const val = input?.value?.trim();
    if (!val) return;

    // 10월 15일 / 10월15일 / 10월 15일 일정
    const reFull = /(\d{1,2})\s*월\s*(\d{1,2})\s*일/;
    // 15일 / 15일 일정
    const reDayOnly = /(^|\s)(\d{1,2})\s*일(?!\s*\S)/;

    let day = null;

    if (reFull.test(val)) {
      const m = val.match(reFull);
      day = parseInt(m[2], 10); // 현재 달만 대상으로 하므로 '일'만 사용
    } else if (reDayOnly.test(val)) {
      const m = val.match(reDayOnly);
      day = parseInt(m[2], 10);
    }

    if (day !== null) {
      e.preventDefault();
      showSchedule(day, false);
      input.value = '';
    }
  });
})();

/* =========================================
   업무 종료 시에만 메인 선택 화면 표출
   - window.genieStartTask(name), window.genieEndTask() 제공
   - 자동 관찰 제거: 명시적 종료 시에만 노출
   ========================================= */
(() => {
  let __currentTask = null; // 'leave' | 'consult' | 'schedule' | 'search' | 'qna' 등
  let __idleTimer = null;

  function resetTaskUI(){
    const main = document.querySelector('#chat-window main') || document.querySelector('main');
    if (!main) return;
    // 진행 중 UI/컨테이너 제거
    main.querySelectorAll('.inline-main-menu,.new-button-container,.career-button-container,.education-course-container,.administrative-work-container,.leave-application-container,.post-suggestion-container').forEach(n=>n.remove());
    // 상담 입력 폼/날짜 박스 제거
    main.querySelectorAll('.consult-date').forEach(el=>{ const b = el.closest('.bot-response'); if (b) b.remove(); });
    main.querySelectorAll('.consult-text').forEach(el=>{ const b = el.closest('.bot-response'); if (b) b.remove(); });
    // 입력창 강제 활성화
    try {
      const input = document.querySelector('.message-input');
      const send  = document.querySelector('.send-button');
      if (input){ input.disabled = false; input.style.opacity=''; input.style.cursor=''; }
      if (send){ send.disabled = false; send.style.opacity=''; send.style.cursor=''; }
    } catch(_){ }
  }

  function showMainMenuInline() {
    const main = document.querySelector('#chat-window main') || document.querySelector('main');
    if (!main) return;

    // 중복 방지: 직전에 만든 인라인 메뉴가 있으면 제거
    const old = main.querySelector('.inline-main-menu');
    if (old) old.remove();

    // 지니봇 프로필(이미지 포함) 간단 안내
    const profile = document.createElement('div');
    profile.className = 'chat-profile inline-main-menu';
    profile.innerHTML = `
      <img src="./img/icon2.png" alt="지니봇">
      <div>
        <div class="chat-name">지니봇</div>
        <div class="chat-bubble">
          <p>다음에 무엇을 하실까요? 아래에서 선택해 주세요.</p>
        </div>
        <div class="chat-time">${new Date().toLocaleTimeString('ko-KR', { hour:'2-digit', minute:'2-digit', hour12:true })}</div>
      </div>
    `;

    // 메인 선택 버튼 묶음
    const buttons = document.createElement('div');
    buttons.className = 'button-container inline-main-menu';
    const labels = [
      '지니에게 물어보기',
      '휴가신청서 작성하기',
      '기능 및 자료 검색하기',
      '오늘 일정 확인하기',
      '상담신청(매니저님)'
    ];
    labels.forEach(text => {
      const b = document.createElement('button');
      b.className = 'choice-button';
      b.textContent = text;
      b.addEventListener('click', () => {
        try {
          if (text === '지니에게 물어보기') {
            if (typeof handleGenieQuestion === 'function') handleGenieQuestion();
          } else if (text === '휴가신청서 작성하기') {
            if (typeof handleLeaveApplication === 'function') handleLeaveApplication();
          } else if (text === '기능 및 자료 검색하기') {
            if (typeof handleSearchFunction === 'function') handleSearchFunction();
          } else if (text === '오늘 일정 확인하기') {
            if (typeof handleTodaySchedule === 'function') handleTodaySchedule();
          } else if (text.indexOf('상담신청') !== -1) {
            if (typeof openConsultFlow === 'function') openConsultFlow();
          }
        } catch (_) {}
      });
      buttons.appendChild(b);
    });

    main.appendChild(profile);
    main.appendChild(buttons);
    try { main.scrollTop = main.scrollHeight; } catch {}
  }

  function startTask(name){
    __currentTask = name || 'unknown';
    // 진행 중에는 인라인 메뉴 제거
    const main = document.querySelector('#chat-window main') || document.querySelector('main');
    const old = main && main.querySelector('.inline-main-menu');
    if (old) old.remove();
    if (typeof window !== 'undefined') window.__genieTaskActive = true;
    resetTaskUI();
    // 유휴 시간 자동 종료(안전장치)
    if (__idleTimer) clearTimeout(__idleTimer);
    __idleTimer = setTimeout(()=>{ try{ endTask(); }catch(_){} }, 120000);
  }

  function endTask(){
    if (!__currentTask) return; // 이미 종료 상태
    __currentTask = null;
    if (typeof window !== 'undefined') window.__genieTaskActive = false;
    if (__idleTimer) { clearTimeout(__idleTimer); __idleTimer = null; }
    showMainMenuInline();
  }

  if (typeof window !== 'undefined') {
    window.genieStartTask = startTask;
    window.genieEndTask = endTask;
    window.genieResetTask = resetTaskUI;
  }
})();

/* =========================================
   지니봇 응답 톤 보강 + 오프토픽 가드 (비침습)
   - 기존 UI/로직 보존, 전송 직전에만 검사
   ========================================= */
(() => {
  const OFFTOPIC_REPLY = '죄송하지만 학원과 관련된 질문에만 답변드릴 수 있습니다';

  const ALLOWED = [
    '지니에게물어보기',
    '휴가신청서작성하기',
    '기능및자료검색하기',
    '오늘일정확인하기',
    '오늘일정확인',
    '상담신청매니저님'
  ];

  const norm = (s='') => s.toLowerCase().replace(/\s+/g,'').replace(/[^\p{L}\p{N}]+/gu,'');
  function isAllowedIntent(text){
    const t = norm(text);
    return ALLOWED.some(k => t.includes(k));
  }

  async function isWithinKnowledge(text){
    try { await loadAcademyData(); } catch {}
    const msg = (text || '').trim();
    // QnA에 매칭되면 허용
    try {
      const ans = typeof findQnaAnswer === 'function' ? findQnaAnswer(msg) : null;
      if (ans) return true;
    } catch {}
    // 공지·자료(notices.xlsx) 제목 매칭되면 허용
    try {
      const link = typeof findPageLink === 'function' ? findPageLink(msg) : null;
      if (link) return true;
    } catch {}
    return false;
  }

  let __lastBlockMsg = '';
  let __lastBlockAt = 0;
  async function guardOfftopic(e, input){
    if (typeof window !== 'undefined' && window.__genieTaskActive) {
      // 작업 흐름 중에는 오프토픽 경고를 표시하지 않음
      return false;
    }
    const v = input?.value?.trim();
    if (!v) return false;
    if (!isAllowedIntent(v) && !(await isWithinKnowledge(v))) {
      e?.preventDefault?.();
      // 입력은 유지하여 사용자가 바로 수정 가능
      const now = Date.now();
      const snapshot = v;
      if (now - __lastBlockAt > 1200 || snapshot !== __lastBlockMsg) {
        if (typeof window.addBotResponse === 'function') {
          window.addBotResponse(OFFTOPIC_REPLY);
        }
        __lastBlockAt = now;
        __lastBlockMsg = snapshot;
      }
      return true;
    }
    return false;
  }

  function bind(){
    const scope = document.querySelector('#chat-window');
    if (!scope) return;
    const input = scope.querySelector('.message-input');
    const send  = scope.querySelector('.send-button');
    if (!input) return;

    if (!input.__toneGuard){
      input.__toneGuard = true;
      input.addEventListener('keydown', async (e)=>{
        if (e.key !== 'Enter' || e.isComposing) return;
        const blocked = await guardOfftopic(e, input);
        if (blocked) return;
      }, true);
    }
    if (send && !send.__toneGuard){
      send.__toneGuard = true;
      send.addEventListener('click', async (e)=>{
        const blocked = await guardOfftopic(e, input);
        if (blocked) return;
      }, true);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bind, { once:true });
  } else {
    bind();
  }
})();

/* =========================================================
   Genie Suggestion Box (localStorage)
   - key: genie:suggestions
   - shape: { id, dt, category, dateWant, detail, status }
   ========================================================= */
(function () {
  const LS_KEY = 'suggestions';

  function readAll() {
    try { return JSON.parse(localStorage.getItem(LS_KEY) || '[]'); }
    catch { return []; }
  }
  function writeAll(arr) {
    localStorage.setItem(LS_KEY, JSON.stringify(arr));
  }
  function saveSuggestion(item) {
    const arr = readAll();
    arr.unshift(item);
    writeAll(arr);
  }

  // UI 렌더: #suggestion-list 에 카드 형태로 표시
  function renderList() {
    const wrap = document.querySelector('#suggestion-list');
    if (!wrap) return;
    const data = readAll();
    wrap.innerHTML = data.map(renderItem).join('') || emptyView();
  }

  function renderItem(it) {
    const dt = new Date(it.dt);
    const time = dt.toLocaleString();
    return `
      <div class="chat-history-item">
        <div class="chat-history-avatar">
          <img src="/img/icon2.png" alt="천재IT교육센터">
        </div>
        <div class="chat-history-content">
          <div class="chat-history-header">
            <span class="chat-history-sender">지니봇 · ${escapeHtml(it.category || '건의함')}</span>
            <span class="chat-history-time">${time}</span>
          </div>
          <div class="chat-history-message">
            ${it.dateWant ? `<div><b>희망일자:</b> ${it.dateWant}</div>` : ``}
            <div>${nl2br(escapeHtml(it.detail || ''))}</div>
          </div>
        </div>
      </div>`;
  }

  function emptyView() {
    return `
      <div class="chat-history-item">
        <div class="chat-history-avatar">
          <img src="/img/icon2.png" alt="천재IT교육센터">
        </div>
        <div class="chat-history-content">
          <div class="chat-history-header">
            <span class="chat-history-sender">지니봇</span>
            <span class="chat-history-time"></span>
          </div>
          <div class="chat-history-message">
            아직 접수된 건의가 없습니다.
          </div>
        </div>
      </div>`;
  }

  // 안전한 텍스트 출력
  function escapeHtml(s) { return (s || '').replace(/[&<>"]/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m])); }
  function nl2br(s) { return s.replace(/\n/g, '<br>'); }

  // 폼 제출 훅: .genie-suggest-form / .genie-consult-form 를 감지
  document.addEventListener('submit', (e) => {
    const form = e.target;
    if (!form || !(form.matches('.genie-suggest-form') || form.matches('.genie-consult-form'))) return;
    e.preventDefault();

    // 카테고리 경로 · 희망일자(date) · 상세내용(textarea) 수집
    const category = form.getAttribute('data-category') || '건의함';
    const dateInput = form.querySelector('input[type="date"]');
    const ta = form.querySelector('textarea');
    const dateWant = dateInput?.value || '';
    const detail = ta?.value?.trim() || '';

    if (!detail) {
      alert('상세 내용을 입력해주세요.');
      return;
    }

    const item = {
      id: String(Date.now()),
      category,
      scheduledDate: dateWant || '',
      content: detail || '',
      status: '처리중',
      createdAt: new Date().toISOString()
    };
    saveSuggestion(item);

    // 전송 확인: 목록 갱신 + 탭 전환
    try { renderSuggestionList(); } catch {}
    try { openSuggestionTab(); } catch {}
    alert('건의가 접수되었습니다. 건의함에서 확인할 수 있습니다.');

    // 폼 초기화
    try { form.reset(); } catch {}
  });

  // 탭 전환: 가운데 하단 버튼(건의함) 클릭 → 건의함 창 오픈
  function openSuggestionTab() {
    const history = document.getElementById('chat-history-window');
    const main = document.getElementById('chat-window');
    const settings = document.getElementById('settings-window');
    if (main) main.classList.add('hidden');
    if (settings) settings.classList.add('hidden');
    if (history) {
      history.classList.remove('hidden');
      try { ensureFloatingTrash(); } catch {}
      try { renderSuggestionList(); } catch {}
    }
  }

  // 하단 탭 가운데 버튼에 이벤트 연결(이미 있다면 중복 방지)
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('nav .nav-button');
    if (!btn) return;
    const text = btn.querySelector('.nav-text')?.textContent?.trim();
    if (text === '건의함') {
      e.preventDefault();
      openSuggestionTab();
    }
  });

  // 초기 로드 시 목록 렌더
  document.addEventListener('DOMContentLoaded', () => { try { renderSuggestionList(); } catch {} });
})();

