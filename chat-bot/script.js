// 전역 함수로 채팅창 열기
function openChatWindow() {
    console.log('openChatWindow 함수 호출됨!');
    const chatWindow = document.getElementById('chat-window');
    
    if (chatWindow) {
        console.log('채팅창 열기 실행');
        chatWindow.classList.remove('hidden');
        console.log('채팅창 열기 완료');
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
    
    // 지니에게 물어보기 버튼 클릭 처리
    function handleGenieQuestion() {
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
        // 사용자 메시지 추가
        addUserMessage('오늘 일정 확인하기');
        
        // 챗봇 응답 추가 (약간의 지연 후)
        setTimeout(() => {
            addBotResponse('오늘의 일정을 확인해드릴게요!');
        }, 500);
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
                    // 초기 챗봇 프로필 영역으로 스크롤
                    scrollToInitialProfile();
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
                    // 초기 챗봇 프로필 영역으로 스크롤
                    scrollToInitialProfile();
                } else if (text === '추가 건의사항') {
                    // 추가 건의사항 버튼 클릭 처리
                    handleSuggestion();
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
                    // 초기 챗봇 프로필 영역으로 스크롤
                    scrollToInitialProfile();
                } else if (text === '추가 건의사항') {
                    // 추가 건의사항 버튼 클릭 처리
                    handleSuggestion();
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
        // 사용자 메시지 추가
        addUserMessage('기능 및 자료 검색하기');
        
        // 챗봇 응답 추가 (약간의 지연 후)
        setTimeout(() => {
            addBotResponse('학생 관리 시스템 내에서 찾고 싶은 내용이 있으신가요? 궁금하신 키워드를 적어주세요. 키워드를 중심으로 학생 관리 시스템 내에서 검색해드릴게요!');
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
                    // 초기 챗봇 프로필 영역으로 스크롤
                    scrollToInitialProfile();
                } else if (text === '추가 건의 사항이 있어.') {
                    // 추가 건의 사항이 있어 버튼 클릭 처리
                    handleSuggestion();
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
                addBotResponse(`<김주영><${message.replace(/-/g, '')}-${message.replace(/-/g, '')}>_.pdf 의 이름으로 휴가신청서 파일이 저장되어 바탕화면에 저장되었습니다.`);
                
                // 추가 버튼들 표시 (약간의 지연 후)
                setTimeout(() => {
                    addLeaveApplicationButtons();
                }, 300);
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
                    // 초기 챗봇 프로필 영역으로 스크롤
                    scrollToInitialProfile();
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
    
    if (messageInput && sendButton) {
        // 엔터키로 메시지 전송
        messageInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                sendMessage();
            }
        });
        
        // 전송 버튼 클릭
        sendButton.addEventListener('click', sendMessage);
    }
    
    // 메시지 전송 함수 (GPT 연결)
    async function sendMessage() {
        const messageInput = document.querySelector('.message-input');
        const main = document.querySelector('main');
        if (!messageInput || !main) return;

        const message = messageInput.value.trim();
        if (!message) return;

        // 1) 사용자 버블 추가 (기존 UI 스타일 그대로)
        // 재사용: addUserMessage는 파일 내에 이미 정의되어 있음
        if (typeof addUserMessage === 'function') {
            addUserMessage(message);
        } else {
            // 혹시 몰라서 최소 폴백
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
        messageInput.value = '';

        // 3) 서버 호출 전에 학원 데이터 매핑 시도 (페이지/Q&A)
        try {
            await loadAcademyData();
            // (1) 페이지 링크 우선 응답
            const pageAns = findPageLink(message);
            if (pageAns) {
                if (typeof addBotResponse === 'function') {
                    addBotResponse(`요청하신 자료는 ${pageAns} 에서 확인할 수 있어요.`);
                }
                return;
            }
            // (2) Q&A 매칭 응답
            const qnaAns = findQnaAnswer(message);
            if (qnaAns) {
                if (typeof addBotResponse === 'function') addBotResponse(qnaAns);
                return;
            }
        } catch(e) {
            console.warn('data match skipped', e);
        }

        // 4) 서버에 /api/chat 호출 → GPT 응답 받아서 봇 버블 추가
        (async () => {
            try {
                const res = await fetch('/api/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ message })
                });
                const data = await res.json();

                const answer = data && data.answer ? data.answer : '답변을 가져오지 못했습니다.';

                // 재사용: addBotResponse는 파일 내에 이미 정의되어 있음
                if (typeof addBotResponse === 'function') {
                    addBotResponse(answer);
                } else {
                    // 폴백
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
                if (typeof addBotResponse === 'function') {
                    addBotResponse('오류가 발생했습니다. 잠시 후 다시 시도해 주세요.');
                }
            }
        })();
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
  return `<a href="${url}" target="_blank" rel="noopener noreferrer">${t}</a>`;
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

const STORAGE_KEY_SUGGEST = 'genie:suggestions';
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
    const item = { id:'sg-'+Date.now(), category, when, text, createdAt:new Date().toISOString() };
    saveSuggestion(item);
    if (typeof addBotResponse==='function') addBotResponse('건의가 접수되었어요. 확인 후 “건의함”에 표시됩니다.');
    dateBox.remove(); formBox.remove();
    renderSuggestionList();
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

function renderSuggestionList(){
  const box = document.querySelector('#chat-history-window .chat-history-list');
  if (!box) return;
  box.innerHTML = '';
  const items = loadSuggestions();
  if (!items.length){
    const empty = document.createElement('div');
    empty.className = 'chat-history-item';
    empty.innerHTML = '<div class="chat-history-content"><div class="chat-history-message">등록된 건의가 없습니다.</div></div>';
    box.appendChild(empty);
    return;
  }
  items.forEach(it=>{
    const el = document.createElement('div');
    el.className = 'chat-history-item';
    el.innerHTML = `
      <div class="chat-history-avatar">
        <img src="./img/icon2.png" alt="지니봇">
      </div>
      <div class="chat-history-content">
        <div class="chat-history-header">
          <span class="chat-history-sender">[${it.category}] ${it.when}</span>
          <span class="chat-history-time">${new Date(it.createdAt).toLocaleString('ko-KR')}</span>
        </div>
        <div class="chat-history-message">${(it.text||'').replace(/\n/g,'<br/>')}</div>
      </div>`;
    box.appendChild(el);
  });
}
document.addEventListener('DOMContentLoaded', renderSuggestionList);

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
      return;
    }

    // 특정일인데 셀 자체가 없으면(현재 달 아님 등)
    if (!cell) {
      appendBotBubble(`<p>${day}일에 해당하는 일정을 찾을 수 없습니다.</p>`);
      return;
    }

    // 이벤트 없음
    if (events.length === 0) {
      appendBotBubble(`<p>${isToday ? '오늘' : `${day}일`} 등록된 일정이 없습니다.</p>`);
      return;
    }

    // 이벤트 있음 → Bold 처리 (빨간색 금지)
    const list = events.map(t => `• <strong>${escapeHtml(t)}</strong>`).join('<br>');
    const title = isToday ? '오늘의 일정 요약' : `${day}일 일정 요약`;
    appendBotBubble(`<p><span class="bold">${title}</span><br>${list}</p>`);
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

/* =========================================================
   Genie Suggestion Box (localStorage)
   - key: genie:suggestions
   - shape: { id, dt, category, dateWant, detail, status }
   ========================================================= */
(function () {
  const LS_KEY = 'genie:suggestions';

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
      id: 'sg-' + Date.now(),
      dt: Date.now(),
      category,
      dateWant,
      detail,
      status: 'submitted'
    };
    saveSuggestion(item);

    // 전송 확인: 목록 갱신 + 탭 전환
    try { renderList(); } catch {}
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
      renderList();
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
  document.addEventListener('DOMContentLoaded', renderList);
})();
