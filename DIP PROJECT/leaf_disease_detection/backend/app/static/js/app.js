// Leaf Disease Detection System - Frontend JS

// DOM Elements
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const fileInfo = document.getElementById('fileInfo');
const fileName = document.getElementById('fileName');
const progressFill = document.getElementById('progressFill');
const resultsSection = document.getElementById('resultsSection');
const errorSection = document.getElementById('errorSection');
const loadingSection = document.getElementById('loadingSection');

// Drag and Drop functionality
uploadArea.addEventListener('click', () => fileInput.click());

uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('border-green-500', 'bg-green-50', 'dark:bg-green-900/20');
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('border-green-500', 'bg-green-50', 'dark:bg-green-900/20');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('border-green-500', 'bg-green-50', 'dark:bg-green-900/20');

    const files = e.dataTransfer.files;
    if (files.length > 0) {
        handleFile(files[0]);
    }
});

fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFile(e.target.files[0]);
    }
});

// Handle file selection
function handleFile(file) {
    // Validate file type
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/bmp'];
    if (!validTypes.includes(file.type)) {
        showError('Invalid file format. Please upload an image file.');
        return;
    }

    // Validate file size (16MB)
    const maxSize = 16 * 1024 * 1024;
    if (file.size > maxSize) {
        showError('File size too large. Maximum size is 16MB.');
        return;
    }

    // Show file info
    fileName.textContent = `Selected: ${file.name} (${formatFileSize(file.size)})`;
    fileInfo.classList.remove('hidden');

    // Upload file
    uploadFile(file);
}

function uploadFile(file) {
    const formData = new FormData();
    formData.append('file', file);

    // Clear previous results
    hideAllSections();
    showSection('loadingSection');

    // Create XMLHttpRequest
    const xhr = new XMLHttpRequest();

    // Track upload progress
    xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
            const percentComplete = (e.loaded / e.total) * 100;
            progressFill.style.width = percentComplete + '%';
        }
    });

    // Handle response
    xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
            try {
                const response = JSON.parse(xhr.responseText);
                if (response.success) {
                    displayResults(response);
                } else {
                    showError(response.error || 'Error processing image');
                }
            } catch (error) {
                showError('Error parsing server response');
                console.error(error);
            }
        } else {
            showError(`Server error: ${xhr.status}`);
        }

        hideSection('loadingSection');
    });

    // Handle errors
    xhr.addEventListener('error', () => {
        showError('Network error. Please check your connection.');
        hideSection('loadingSection');
    });

    // Send request
    xhr.open('POST', '/upload');
    xhr.send(formData);
}

function displayResults(response) {
    hideAllSections();
    showSection('resultsSection');

    // Scroll to results
    resultsSection.scrollIntoView({ behavior: 'smooth' });

    // Update disease name
    const diseaseName = document.getElementById('diseaseName');
    diseaseName.textContent = response.disease;

    // Update confidence
    const confidenceBar = document.getElementById('confidenceBar');
    const confidenceText = document.getElementById('confidenceText');
    const confidence = response.confidence;

    confidenceBar.style.width = (confidence * 100) + '%';
    confidenceText.textContent = response.confidence_percentage;

    // Set confidence bar color based on confidence
    if (confidence > 0.8) {
        confidenceBar.style.background = 'linear-gradient(90deg, #10b981, #059669)';
    } else if (confidence > 0.6) {
        confidenceBar.style.background = 'linear-gradient(90deg, #f59e0b, #d97706)';
    } else {
        confidenceBar.style.background = 'linear-gradient(90deg, #ef4444, #dc2626)';
    }

    // Display visualization
    const resultImage = document.getElementById('resultImage');
    resultImage.src = response.visualization;

    // Display confidence category and infection severity
    const confidenceCategoryEl = document.getElementById('confidenceCategory');
    const infectionRatioEl = document.getElementById('infectionRatio');
    const confidenceAlertEl = document.getElementById('confidenceAlert');

    confidenceCategoryEl.textContent = response.confidence_category || 'Unknown';
    infectionRatioEl.textContent = response.infection_ratio !== null && response.infection_ratio !== undefined
        ? `${(response.infection_ratio * 100).toFixed(1)}%` : 'N/A';

    // Show or hide low confidence warning without breaking the results view
    if (response.confidence_alert) {
        confidenceAlertEl.textContent = response.confidence_alert;
        confidenceAlertEl.classList.remove('hidden');
    } else {
        confidenceAlertEl.classList.add('hidden');
    }

    // Display recommendation
    displayRecommendation(response.recommendation);

    // Display top predictions
    displayTopPredictions(response.top_predictions);

    // Add fade-in animation
    resultsSection.classList.add('animate-fade-in');
}

function displayRecommendation(recommendation) {
    const recommendationContent = document.getElementById('recommendationContent');
    recommendationContent.innerHTML = '';

    // Disease and confidence
    const diseaseItem = document.createElement('div');
    diseaseItem.className = 'glass p-4 rounded-xl mb-4';
    diseaseItem.innerHTML = `
        <strong class="text-lg">${recommendation.disease}</strong>
        <p class="text-gray-600 dark:text-gray-400">Confidence: ${(recommendation.confidence * 100).toFixed(2)}%</p>
    `;
    recommendationContent.appendChild(diseaseItem);

    // Severity
    const severityClass = `severity-${recommendation.severity.toLowerCase().replace(' ', '-')}`;
    const severityItem = document.createElement('div');
    severityItem.className = 'glass p-4 rounded-xl mb-4';
    severityItem.innerHTML = `
        <strong>Severity Level:</strong>
        <p class="text-xl font-bold ${recommendation.severity.toLowerCase().includes('high') ? 'text-red-500' : recommendation.severity.toLowerCase().includes('medium') ? 'text-yellow-500' : 'text-green-500'}">${recommendation.severity}</p>
    `;
    recommendationContent.appendChild(severityItem);

    // Urgency
    const urgencyClass = `urgency-${recommendation.urgency.toLowerCase()}`;
    const urgencyItem = document.createElement('div');
    urgencyItem.className = 'glass p-4 rounded-xl mb-4';
    urgencyItem.innerHTML = `
        <strong>Action Required:</strong>
        <p class="text-lg font-semibold ${recommendation.urgency.toLowerCase() === 'high' ? 'text-red-500' : recommendation.urgency.toLowerCase() === 'medium' ? 'text-yellow-500' : 'text-green-500'}">${recommendation.urgency}</p>
        <p>${recommendation.immediate_action}</p>
    `;
    recommendationContent.appendChild(urgencyItem);

    // Treatments
    if (recommendation.recommended_treatments && recommendation.recommended_treatments.length > 0) {
        const treatmentItem = document.createElement('div');
        treatmentItem.className = 'glass p-4 rounded-xl mb-4';
        let treatmentHTML = '<strong>Recommended Treatments:</strong><ul class="mt-2 space-y-1">';
        recommendation.recommended_treatments.forEach(treatment => {
            treatmentHTML += `<li class="flex items-center"><span class="w-2 h-2 bg-green-500 rounded-full mr-2"></span>${treatment}</li>`;
        });
        treatmentHTML += '</ul>';
        treatmentItem.innerHTML = treatmentHTML;
        recommendationContent.appendChild(treatmentItem);
    }

    // Additional tips
    if (recommendation.additional_tips && recommendation.additional_tips.length > 0) {
        const tipsItem = document.createElement('div');
        tipsItem.className = 'glass p-4 rounded-xl';
        let tipsHTML = '<strong>Additional Tips:</strong><ul class="mt-2 space-y-1">';
        recommendation.additional_tips.forEach(tip => {
            tipsHTML += `<li class="flex items-center"><span class="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>${tip}</li>`;
        });
        tipsHTML += '</ul>';
        tipsItem.innerHTML = tipsHTML;
        recommendationContent.appendChild(tipsItem);
    }
}

function displayTopPredictions(predictions) {
    const topPredictionsDiv = document.getElementById('topPredictions');
    topPredictionsDiv.innerHTML = '';

    // Accept array of top predictions (disease/probability)
    const topList = Array.isArray(predictions) ? predictions : [];

    topList.forEach(item => {
        const disease = item.disease || item[0];
        const probability = item.probability || item[1] || 0;
        const probability_percent = (probability * 100).toFixed(1);

        const predictItem = document.createElement('div');
        predictItem.className = 'glass p-4 rounded-xl flex items-center justify-between';
        predictItem.innerHTML = `
            <div class="flex items-center space-x-3">
                <div class="w-3 h-3 bg-gradient-to-r from-green-500 to-blue-500 rounded-full"></div>
                <div>
                    <div class="font-semibold">${disease}</div>
                    <div class="text-sm text-gray-600 dark:text-gray-400">${probability_percent}%</div>
                </div>
            </div>
            <div class="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div class="bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full transition-all duration-1000" style="width: ${probability * 100}%"></div>
            </div>
        `;

        topPredictionsDiv.appendChild(predictItem);
    });
}

function showError(errorMessage) {
    hideAllSections();
    showSection('errorSection');

    const errorMessageElement = document.getElementById('errorMessage');
    errorMessageElement.textContent = errorMessage;

    console.error('Error:', errorMessage);
}

function clearResults() {
    hideAllSections();
    fileInfo.classList.add('hidden');
    progressFill.style.width = '0%';
    fileInput.value = '';
    fileName.textContent = '';

    const confidenceAlertEl = document.getElementById('confidenceAlert');
    if (confidenceAlertEl) {
        confidenceAlertEl.classList.add('hidden');
        confidenceAlertEl.textContent = '';
    }
}

function showSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.classList.remove('hidden');
    }
}

function hideSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.classList.add('hidden');
    }
}

function hideAllSections() {
    hideSection('resultsSection');
    hideSection('errorSection');
    hideSection('loadingSection');
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

// Fetch and display diseases on page load
document.addEventListener('DOMContentLoaded', () => {
    console.log('Leaf Disease Detection System loaded');

    // Initialize scroll progress and navbar effects
    initScrollEffects();

    // Optional: Fetch disease list
    fetch('/api/diseases')
        .then(response => response.json())
        .then(data => {
            console.log(`System ready. ${data.count} diseases in database.`);
        })
        .catch(error => console.log('Info: Disease list not available'));
});

// Scroll effects and progress bar
function initScrollEffects() {
    const progressBar = document.getElementById('progressBar');
    const navbar = document.getElementById('navbar');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const closeMobileMenu = document.getElementById('close-mobile-menu');
    const themeToggle = document.getElementById('theme-toggle');
    const themeToggleFloating = document.getElementById('theme-toggle-floating');

    const setDarkMode = (dark) => {
        document.documentElement.classList.toggle('dark', dark);
        localStorage.setItem('theme', dark ? 'dark' : 'light');
        const label = dark ? 'Light' : 'Dark';
        if (themeToggle) themeToggle.innerText = label;
    };

    const stored = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setDarkMode(stored === 'dark' || (!stored && prefersDark));

    const toggleDark = () => setDarkMode(!document.documentElement.classList.contains('dark'));
    if (themeToggle) themeToggle.addEventListener('click', toggleDark);
    if (themeToggleFloating) themeToggleFloating.addEventListener('click', toggleDark);

    window.addEventListener('scroll', () => {
        const scrollTop = window.pageYOffset;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? scrollTop / docHeight : 0;

        if (progressBar) progressBar.style.transform = `scaleX(${Math.min(Math.max(progress, 0), 1)})`;
        if (navbar) {
            if (scrollTop > 48) navbar.classList.add('scrolled');
            else navbar.classList.remove('scrolled');
        }
    });

    if (mobileMenuBtn && mobileMenu && closeMobileMenu) {
        mobileMenuBtn.addEventListener('click', () => mobileMenu.classList.add('open'));
        closeMobileMenu.addEventListener('click', () => mobileMenu.classList.remove('open'));
        mobileMenu.addEventListener('click', (e) => { if (e.target === mobileMenu) mobileMenu.classList.remove('open'); });
        mobileMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => mobileMenu.classList.remove('open')));
    }

    document.querySelectorAll('.card-3d').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            const max = 8;
            card.style.transform = `perspective(1000px) rotateX(${y * max}deg) rotateY(${x * max}deg) translateY(-4px)`;
        });
        card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });

    document.querySelectorAll('button, .card-3d').forEach(element => {
        element.addEventListener('click', function (e) {
            const ripple = document.createElement('div');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            ripple.className = 'ripple-effect';
            ripple.style.width = ripple.style.height = `${size}px`;
            ripple.style.left = `${x}px`;
            ripple.style.top = `${y}px`;
            this.appendChild(ripple);
            setTimeout(() => ripple.remove(), 600);
        });
    });
}
