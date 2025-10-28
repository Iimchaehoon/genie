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
        // 사용자 메시지 추가
        addUserMessage('휴가신청서 작성하기');
        
        // 챗봇 응답 추가 (약간의 지연 후)
        setTimeout(() => {
            addBotResponse('제출하고자 하는 휴가신청서의 기간을 입력해주세요.<br>YYYY-MM-DD 혹은 YYYYMMDD 형태로 입력해주세요.');
            
            // 메시지 입력창 활성화 (지니봇 응답 직후)
            setTimeout(() => {
                activateLeaveApplicationInput();
            }, 200);
        }, 500);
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
    
    // 메시지 전송 함수
    function sendMessage() {
        const message = messageInput.value.trim();
        if (message) {
            console.log('전송된 메시지:', message);
            // 여기에 메시지 전송 로직 추가 가능
            messageInput.value = '';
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
});
