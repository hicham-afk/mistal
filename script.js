// 🔑 ضع API Key الخاص بك هنا
const MISTRAL_API_KEY = 'your_mistral_api_key_here'; // استبدل بمفتاحك
const MISTRAL_API_URL = 'https://api.mistral.ai/v1/chat/completions';

// عناصر DOM
const chatContainer = document.getElementById('chat-container');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const clearBtn = document.getElementById('clear-chat');
const loading = document.getElementById('loading');
const currentTime = document.getElementById('current-time');

// تحديث الوقت الحالي
function updateCurrentTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('ar-SA', {
        hour: '2-digit',
        minute: '2-digit'
    });
    currentTime.textContent = timeString;
}

// تحديث الوقت كل دقيقة
updateCurrentTime();
setInterval(updateCurrentTime, 60000);

// ضبط ارتفاع textarea تلقائياً
userInput.addEventListener('input', function() {
    this.style.height = 'auto';
    this.style.height = (this.scrollHeight) + 'px';
});

// التعامل مع ضغط Enter
function handleKeyPress(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
}

// إضافة رسالة إلى الدردشة
function addMessage(text, sender) {
    const messageDiv = document.createElement('div');
    const timestamp = new Date().toLocaleTimeString('ar-SA', {
        hour: '2-digit',
        minute: '2-digit'
    });
    
    if (sender === 'user') {
        messageDiv.className = 'user-message';
        messageDiv.innerHTML = 
            <div class="avatar">
                <i class="fas fa-user"></i>
            </div>
            <div class="message-content">
                <div class="sender">أنت</div>
                <div class="text">${text}</div>
                <div class="timestamp">${timestamp}</div>
            </div>
        ;
    } else {
        messageDiv.className = 'bot-message';
        messageDiv.innerHTML = 
            <div class="avatar">
                <i class="fas fa-robot"></i>
            </div>
            <div class="message-content">
                <div class="sender">مساعد Mistral</div>
                <div class="text">${text}</div>
                <div class="timestamp">${timestamp}</div>
            </div>
        ;
    }
    
    chatContainer.appendChild(messageDiv);
    scrollToBottom();
}

// التمرير لآخر رسالة
function scrollToBottom() {
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

// إظهار/إخفاء التحميل
function showLoading() {
    loading.classList.remove('hidden');
}

function hideLoading() {
    loading.classList.add('hidden');
}

// إرسال رسالة إلى Mistral API
async function sendToMistral(message) {
    try {
        const response = await fetch(MISTRAL_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': Bearer ${MISTRAL_API_KEY}
            },
            body: JSON.stringify({
                model: 'mistral-tiny', // أو 'mistral-small' أو 'mistral-medium'
                messages: [
                    {
                        role: 'system',
                        content: 'أنت مساعد ذكي ومفيد. تحدث باللغة العربية الفصحى والإنجليزية. كن دقيقاً ومفيداً في إجاباتك.'
                    },
                    {
                        role: 'user',
                        content: message
                    }
                ],
                max_tokens: 500,
                temperature: 0.7
            })
        });

        if (!response.ok) {
            throw new Error(خطأ في API: ${response.status});
        }

        const data = await response.json();
        return data.choices[0].message.content;
    } catch (error) {
        console.error('خطأ:', error);
        throw error;
    }
}
// إرسال الرسالة
async function sendMessage() {
    const message = userInput.value.trim();
    
    if (!message) return;
    
    // إضافة رسالة المستخدم
    addMessage(message, 'user');
    userInput.value = '';
    userInput.style.height = 'auto';
    
    // إظهار التحميل
    showLoading();
    
    try {
        // إرسال إلى Mistral
        const response = await sendToMistral(message);
        
        // إضافة رد المساعد
        addMessage(response, 'bot');
    } catch (error) {
        // في حالة الخطأ، استخدم رداً افتراضياً (للتجربة بدون API)
        const fallbackResponses = [
            "أنا مساعد ذكي افتراضي. للحصول على إجابات حقيقية، يرجى إضافة Mistral API Key.",
            "هذه نسخة تجريبية. قم بإضافة مفتاح API الخاص بك للاتصال بـ Mistral AI.",
            "للأسف لا يمكنني الاتصال بخدمة Mistral حالياً. يرجى التأكد من إعدادات API."
        ];
        const randomResponse = fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
        addMessage(randomResponse, 'bot');
        
        console.log('للحصول على API Key حقيقي، قم بالتسجيل في: https://console.mistral.ai/');
    } finally {
        hideLoading();
        scrollToBottom();
    }
}

// مسح المحادثة
clearBtn.addEventListener('click', function() {
    const messages = chatContainer.querySelectorAll('.user-message, .bot-message');
    messages.forEach(msg => {
        if (!msg.closest('.welcome-message')) {
            msg.remove();
        }
    });
    
    // إظهار رسالة تأكيد
    const confirmMsg = document.createElement('div');
    confirmMsg.className = 'bot-message';
    confirmMsg.innerHTML = 
        <div class="avatar">
            <i class="fas fa-robot"></i>
        </div>
        <div class="message-content">
            <div class="sender">مساعد Mistral</div>
            <div class="text">تم مسح سجل المحادثة. كيف يمكنني مساعدتك الآن؟</div>
            <div class="timestamp">${new Date().toLocaleTimeString('ar-SA')}</div>
        </div>
    ;
    
    const welcomeMsg = document.querySelector('.welcome-message');
    if (welcomeMsg) {
        welcomeMsg.after(confirmMsg);
    } else {
        chatContainer.prepend(confirmMsg);
    }
    
    scrollToBottom();
});

// إضافة أحداث للأزرار
sendBtn.addEventListener('click', sendMessage);
userInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

// زر المايكروفون (تخصيص صوتي)
document.getElementById('mic-btn').addEventListener('click', function() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognition.lang = 'ar-SA';
        
        recognition.onresult = function(event) {
            const transcript = event.results[0][0].transcript;
            userInput.value = transcript;
            userInput.dispatchEvent(new Event('input'));
        };
        
        recognition.start();
    } else {
        alert('التعرف على الصوت غير مدعوم في هذا المتصفح');
    }
});

// التمرير السلس
chatContainer.addEventListener('DOMNodeInserted', function() {
    scrollToBottom();
});

// إضافة تأثيرات
document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('click', function() {
        this.style.transform = 'scale(0.95)';
        setTimeout(() => {
            this.style.transform = '';
        }, 150);
    });
});