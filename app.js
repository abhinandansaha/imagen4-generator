class ImageGenerator {
    constructor() {
        this.apiKey = '';
        this.selectedRatio = '1:1';
        this.selectedCount = 1;
        this.isGenerating = false;
        this.apiKeyExpanded = false;
        
        this.initializeApp();
    }

    initializeApp() {
        // Wait for DOM to be fully loaded
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.bindEvents();
                this.loadStoredApiKey();
            });
        } else {
            this.bindEvents();
            this.loadStoredApiKey();
        }
    }

    bindEvents() {
        console.log('Binding events...');
        
        // API Key toggle
        const apiKeyToggle = document.getElementById('apiKeyToggle');
        const apiKeyContainer = document.getElementById('apiKeyContainer');
        const apiKeySave = document.getElementById('apiKeySave');
        const apiKeyInput = document.getElementById('apiKeyInput');

        if (apiKeyToggle) {
            apiKeyToggle.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('API key toggle clicked');
                this.toggleApiKeySection();
            });
        }

        if (apiKeySave) {
            apiKeySave.addEventListener('click', (e) => {
                e.preventDefault();
                this.saveApiKey();
            });
        }

        if (apiKeyInput) {
            apiKeyInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.saveApiKey();
                }
            });

            apiKeyInput.addEventListener('input', () => {
                this.updateApiKeyVisualState();
            });
        }

        // Aspect ratio buttons
        const ratioButtons = document.querySelectorAll('.ratio-btn');
        console.log('Found ratio buttons:', ratioButtons.length);
        ratioButtons.forEach((btn, index) => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Ratio button clicked:', btn.dataset.ratio);
                ratioButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.selectedRatio = btn.dataset.ratio;
            });
        });

        // Image count buttons
        const countButtons = document.querySelectorAll('.count-btn');
        console.log('Found count buttons:', countButtons.length);
        countButtons.forEach((btn, index) => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Count button clicked:', btn.dataset.count);
                countButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.selectedCount = parseInt(btn.dataset.count);
            });
        });

        // Generate button
        const generateBtn = document.getElementById('generateBtn');
        if (generateBtn) {
            generateBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Generate button clicked');
                this.generateImages();
            });
        }

        // Modal events
        const modal = document.getElementById('imageModal');
        const modalOverlay = document.getElementById('modalOverlay');
        const modalClose = document.getElementById('modalClose');
        const modalDownload = document.getElementById('modalDownload');

        if (modalOverlay) {
            modalOverlay.addEventListener('click', () => this.closeModal());
        }
        if (modalClose) {
            modalClose.addEventListener('click', () => this.closeModal());
        }
        if (modalDownload) {
            modalDownload.addEventListener('click', () => this.downloadModalImage());
        }

        // Prompt input Enter key
        const promptInput = document.getElementById('promptInput');
        if (promptInput) {
            promptInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.generateImages();
                }
            });

            // Test text visibility
            promptInput.addEventListener('input', () => {
                console.log('Prompt input value:', promptInput.value);
            });
        }

        // Click outside API key container to close
        document.addEventListener('click', (e) => {
            if (this.apiKeyExpanded && 
                apiKeyToggle && !apiKeyToggle.contains(e.target) && 
                apiKeyContainer && !apiKeyContainer.contains(e.target)) {
                this.toggleApiKeySection();
            }
        });

        console.log('All events bound successfully');
    }

    toggleApiKeySection() {
        console.log('Toggling API key section, current state:', this.apiKeyExpanded);
        const apiKeyToggle = document.getElementById('apiKeyToggle');
        const apiKeyContainer = document.getElementById('apiKeyContainer');
        
        if (!apiKeyToggle || !apiKeyContainer) {
            console.error('API key elements not found');
            return;
        }
        
        this.apiKeyExpanded = !this.apiKeyExpanded;
        
        if (this.apiKeyExpanded) {
            apiKeyContainer.classList.remove('hidden');
            apiKeyToggle.classList.add('active');
            console.log('API key section opened');
            // Focus the input when opened
            setTimeout(() => {
                const input = document.getElementById('apiKeyInput');
                if (input) input.focus();
            }, 100);
        } else {
            apiKeyContainer.classList.add('hidden');
            apiKeyToggle.classList.remove('active');
            console.log('API key section closed');
        }
        
        this.updateApiKeyVisualState();
    }

    updateApiKeyVisualState() {
        const toggle = document.getElementById('apiKeyToggle');
        const input = document.getElementById('apiKeyInput');
        
        if (!toggle) return;
        
        if (this.apiKey || (input && input.value.trim())) {
            toggle.style.borderColor = 'var(--success-color)';
            toggle.style.background = 'rgba(0, 255, 136, 0.1)';
        } else if (this.apiKeyExpanded) {
            toggle.style.borderColor = 'var(--color-accent)';
            toggle.style.background = 'rgba(0, 191, 255, 0.1)';
        } else {
            toggle.style.borderColor = 'var(--border-color)';
            toggle.style.background = 'var(--bg-surface)';
        }
    }

    loadStoredApiKey() {
        // Note: We're not using localStorage due to sandbox restrictions
        this.updateApiKeyVisualState();
    }

    saveApiKey() {
        const apiKeyInput = document.getElementById('apiKeyInput');
        if (!apiKeyInput) return;
        
        const apiKey = apiKeyInput.value.trim();
        console.log('Saving API key, length:', apiKey.length);

        if (!apiKey) {
            this.showStatus('Please enter a valid API key', 'error');
            return;
        }

        this.apiKey = apiKey;
        this.toggleApiKeySection(); // Close the section
        this.showStatus('API key saved successfully! You can now generate images.', 'success');
        this.updateApiKeyVisualState();
    }

    async generateImages() {
        console.log('Generate images called');
        if (this.isGenerating) {
            console.log('Already generating, skipping');
            return;
        }

        const promptInput = document.getElementById('promptInput');
        if (!promptInput) {
            console.error('Prompt input not found');
            return;
        }
        
        const prompt = promptInput.value.trim();
        console.log('Prompt:', prompt);

        if (!prompt) {
            this.showStatus('Please enter a prompt to generate images', 'warning');
            promptInput.focus();
            return;
        }

        if (!this.apiKey) {
            this.showStatus('Please configure your API key first by clicking the API Key button', 'warning');
            if (!this.apiKeyExpanded) {
                this.toggleApiKeySection();
            }
            return;
        }

        this.setGeneratingState(true);
        this.showStatus('Generating images... This may take a few moments.', 'info');

        try {
            const images = await this.callGeminiAPI(prompt);
            this.displayImages(images);
            this.showStatus(`Successfully generated ${images.length} image(s)!`, 'success');
        } catch (error) {
            console.error('Generation error:', error);
            let errorMessage = 'Failed to generate images. ';
            
            if (error.message.includes('401') || error.message.includes('unauthorized')) {
                errorMessage += 'Please check your API key.';
            } else if (error.message.includes('quota') || error.message.includes('limit')) {
                errorMessage += 'API quota exceeded. Please try again later.';
            } else if (error.message.includes('400')) {
                errorMessage += 'Invalid request. Please try a different prompt or settings.';
            } else {
                errorMessage += error.message;
            }
            
            this.showStatus(errorMessage, 'error');
        } finally {
            this.setGeneratingState(false);
        }
    }

    async callGeminiAPI(prompt) {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/imagen-4.0-generate-preview-06-06:predict?key=${this.apiKey}`;
        
        console.log('API call with:', {
            prompt,
            aspectRatio: this.selectedRatio,
            sampleCount: this.selectedCount
        });
        
        // Correct API payload structure
        const requestBody = {
            instances: [
                {
                    prompt: prompt
                }
            ],
            parameters: {
                sampleCount: this.selectedCount,
                aspectRatio: this.selectedRatio
            }
        };

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const errorMessage = errorData.error?.message || 
                               errorData.message || 
                               `API request failed with status ${response.status}`;
            throw new Error(errorMessage);
        }

        const data = await response.json();
        console.log('API response:', data);
        
        // Handle different possible response structures
        let predictions = data.predictions || data.candidates || data.images || [];
        
        if (predictions.length === 0) {
            throw new Error('No images were generated. Please try a different prompt.');
        }

        return predictions.map((prediction, index) => ({
            id: Date.now() + index,
            base64: prediction.bytesBase64Encoded || 
                   prediction.image?.data || 
                   prediction.base64 || 
                   prediction.data ||
                   prediction.imageData,
            prompt: prompt
        }));
    }

    displayImages(images) {
        const resultsGrid = document.getElementById('resultsGrid');
        if (!resultsGrid) return;
        
        images.forEach(image => {
            if (image.base64) {
                const resultItem = this.createImageElement(image);
                resultsGrid.appendChild(resultItem);
                
                // Animate in
                setTimeout(() => {
                    resultItem.style.opacity = '1';
                    resultItem.style.transform = 'translateY(0)';
                }, 100);
            }
        });
    }

    createImageElement(imageData) {
        const resultItem = document.createElement('div');
        resultItem.className = 'result-item';
        resultItem.style.opacity = '0';
        resultItem.style.transform = 'translateY(20px)';
        resultItem.style.transition = 'all 0.5s ease';

        const img = document.createElement('img');
        img.className = 'result-image';
        img.src = `data:image/png;base64,${imageData.base64}`;
        img.alt = 'Generated Image';
        img.loading = 'lazy';

        // Handle image load errors
        img.onerror = () => {
            img.alt = 'Failed to load image';
            resultItem.style.backgroundColor = 'var(--bg-surface)';
        };

        const actions = document.createElement('div');
        actions.className = 'result-actions';

        const downloadBtn = document.createElement('button');
        downloadBtn.className = 'download-btn';
        downloadBtn.textContent = 'Download';
        downloadBtn.onclick = (e) => {
            e.stopPropagation();
            this.downloadImage(imageData.base64, `generated-image-${imageData.id}.png`);
        };

        actions.appendChild(downloadBtn);
        resultItem.appendChild(img);
        resultItem.appendChild(actions);

        // Click to open modal
        resultItem.addEventListener('click', () => {
            this.openModal(imageData);
        });

        return resultItem;
    }

    openModal(imageData) {
        const modal = document.getElementById('imageModal');
        const modalImage = document.getElementById('modalImage');
        
        if (!modal || !modalImage) return;
        
        modalImage.src = `data:image/png;base64,${imageData.base64}`;
        modalImage.dataset.base64 = imageData.base64;
        modalImage.dataset.id = imageData.id;
        
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    closeModal() {
        const modal = document.getElementById('imageModal');
        if (!modal) return;
        
        modal.classList.add('hidden');
        document.body.style.overflow = '';
    }

    downloadModalImage() {
        const modalImage = document.getElementById('modalImage');
        if (!modalImage) return;
        
        const base64 = modalImage.dataset.base64;
        const id = modalImage.dataset.id;
        
        if (base64) {
            this.downloadImage(base64, `generated-image-${id}.png`);
        }
    }

    // CORRECT DOWNLOAD IMPLEMENTATION
    downloadImage(base64String, filename) {
        try {
            console.log('Starting download for:', filename);
            
            // Remove data URL prefix if present
            const base64Data = base64String.split(',')[1] || base64String;
            
            // Convert base64 to blob
            const byteCharacters = atob(base64Data);
            const byteNumbers = new Array(byteCharacters.length);
            for (let i = 0; i < byteCharacters.length; i++) {
                byteNumbers[i] = byteCharacters.charCodeAt(i);
            }
            const byteArray = new Uint8Array(byteNumbers);
            const blob = new Blob([byteArray], { type: 'image/png' });
            
            // Create download link
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = url;
            a.download = filename || 'generated-image.png';
            document.body.appendChild(a);
            a.click();
            
            // Clean up
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            this.showStatus('Image downloaded successfully!', 'success');
            console.log('Download completed successfully');
        } catch (error) {
            console.error('Download error:', error);
            this.showStatus('Failed to download image. Please try again.', 'error');
        }
    }

    setGeneratingState(isGenerating) {
        console.log('Setting generating state:', isGenerating);
        this.isGenerating = isGenerating;
        const generateBtn = document.getElementById('generateBtn');
        const btnText = generateBtn ? generateBtn.querySelector('.btn-text') : null;
        const btnLoading = generateBtn ? generateBtn.querySelector('.btn-loading') : null;

        if (!generateBtn || !btnText || !btnLoading) {
            console.error('Generate button elements not found');
            return;
        }

        if (isGenerating) {
            generateBtn.disabled = true;
            btnText.classList.add('hidden');
            btnLoading.classList.remove('hidden');
        } else {
            generateBtn.disabled = false;
            btnText.classList.remove('hidden');
            btnLoading.classList.add('hidden');
        }
    }

    showStatus(message, type) {
        console.log('Showing status:', message, type);
        const statusElement = document.getElementById('statusMessage');
        if (!statusElement) {
            console.error('Status element not found');
            return;
        }
        
        statusElement.textContent = message;
        statusElement.className = `status-message ${type}`;
        statusElement.classList.remove('hidden');

        // Auto-hide after appropriate time based on type
        const hideTime = type === 'error' ? 8000 : type === 'warning' ? 6000 : 5000;
        setTimeout(() => {
            statusElement.classList.add('hidden');
        }, hideTime);
    }
}

// Initialize the app when DOM is loaded
const initApp = () => {
    console.log('Initializing Image Generator...');
    new ImageGenerator();
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Escape to close modal
    if (e.key === 'Escape') {
        const modal = document.getElementById('imageModal');
        if (modal && !modal.classList.contains('hidden')) {
            modal.classList.add('hidden');
            document.body.style.overflow = '';
        }
    }
});