// Initialize AOS Animation Library
if (typeof AOS !== 'undefined') {
    document.documentElement.classList.add('aos-ready');
    AOS.init({
    duration: 800,
    once: true,
    offset: 100
    });
}

// Navigation Scroll Effect
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('nav-scrolled');
    } else {
        navbar.classList.remove('nav-scrolled');
    }
});

// Mobile Menu
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
const closeMenu = document.getElementById('close-menu');

mobileMenuBtn.addEventListener('click', () => {
    mobileMenu.classList.add('active');
});

closeMenu.addEventListener('click', () => {
    mobileMenu.classList.remove('active');
});

mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        mobileMenu.classList.remove('active');
    });
});

// Consultation booking form
const EMAILJS_PUBLIC_KEY = 'nB2IbjSHdZBl9Pi8Y';
const EMAILJS_SERVICE_ID = 'service_2iyppio';
const ADMIN_TEMPLATE_ID = 'template_wi0eoua';
const CLIENT_TEMPLATE_ID = 'template_cmgrgkm';

if (typeof emailjs !== 'undefined') {
    emailjs.init({
        publicKey: EMAILJS_PUBLIC_KEY
    });
}

const dateInput = document.getElementById('bookingDate');
const today = new Date();
const localToday = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0')
].join('-');
dateInput.min = localToday;

const bookingForm = document.getElementById('bookingForm');
const submitButton = document.getElementById('submitButton');
const formMessage = document.getElementById('formMessage');

bookingForm.addEventListener('submit', async event => {
    event.preventDefault();

    if (!bookingForm.reportValidity()) {
        return;
    }

    if (typeof emailjs === 'undefined') {
        console.error('EmailJS is unavailable. Check that the EmailJS SDK loaded successfully.');
        formMessage.textContent = 'We could not connect to the booking service. Please try again or contact us directly.';
        formMessage.className = 'consultation-message error';
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = 'Sending your request...';
    formMessage.textContent = '';
    formMessage.className = 'consultation-message';

    const formData = new FormData(bookingForm);
    const templateParams = {
        fullName: formData.get('fullName'),
        email: formData.get('email'),
        businessName: formData.get('businessName'),
        phone: formData.get('phone'),
        businessType: formData.get('businessType'),
        website: formData.get('website') || 'Not provided',
        booking_date: formData.get('bookingDate'),
        booking_time: formData.get('bookingTime'),
        message: formData.get('message') || 'No additional message'
    };

    let adminEmailSent = false;

    try {
        await emailjs.send(EMAILJS_SERVICE_ID, ADMIN_TEMPLATE_ID, templateParams);
        adminEmailSent = true;

        await emailjs.send(EMAILJS_SERVICE_ID, CLIENT_TEMPLATE_ID, templateParams);

        formMessage.textContent = 'Thank you! Your consultation request has been received. A confirmation email will be sent to you.';
        formMessage.className = 'consultation-message success';
        bookingForm.reset();
        dateInput.min = localToday;
    } catch (error) {
        console.error('EmailJS submission error:', error);

        formMessage.textContent = adminEmailSent
            ? 'Your request was received, but we could not send the confirmation email. Please contact us if you need confirmation.'
            : 'We could not complete your request. Please try again or contact us directly.';
        formMessage.className = 'consultation-message error';
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = 'Request My Free Consultation';
    }
});

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', event => {
        event.preventDefault();
        const href = anchor.getAttribute('href');
        if (href === '#') { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
        const target = document.getElementById(href.slice(1));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Counter Animation for Metrics
function animateValue(obj, start, end, duration) {
    let startTimestamp = null;
    const step = timestamp => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        obj.innerHTML = Math.floor(progress * (end - start) + start);
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

// Intersection Observer for counters
const observerOptions = {
    threshold: 0.5
};

const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const metricValue = entry.target.querySelector('.metric-value');
            if (metricValue && !metricValue.classList.contains('counted')) {
                metricValue.classList.add('counted');
                const text = metricValue.textContent;
                const num = parseInt(text.replace(/[^0-9]/g, ''));
                if (!isNaN(num)) {
                    animateValue(metricValue, 0, num, 2000);
                }
            }
        }
    });
}, observerOptions);

document.querySelectorAll('.metric-value').forEach(el => {
    observer.observe(el.parentElement);
});
