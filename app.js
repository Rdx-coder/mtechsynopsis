// Comprehensive Synopsis Website Controller - Fixed Version
class SynopsisController {
    constructor() {
        this.currentFontSize = 'normal';
        this.isFullscreen = false;
        this.isDarkTheme = this.detectPreferredTheme();
        this.searchData = [];
        this.tocItems = [];
        this.readingProgress = 0;
        this.estimatedReadingTime = 15; // minutes
        
        // Initialize components
        this.init();
    }
    
    init() {
        console.log('Initializing Synopsis Controller...');
        
        try {
            // Wait a bit for DOM to be fully ready
            setTimeout(() => {
                this.setupEventListeners();
                this.generateTableOfContents();
                this.initializeSearch();
                this.setupProgressTracking();
                this.animateCounters();
                this.applyTheme();
                this.updateReadingStats();
                this.highlightCurrentSection();
                
                console.log('Synopsis Controller initialized successfully');
            }, 100);
            
        } catch (error) {
            console.error('Error initializing Synopsis Controller:', error);
            // Continue with basic functionality
            this.setupBasicEventListeners();
        }
    }
    
    setupEventListeners() {
        // Print buttons with error handling
        this.bindPrintButtons();
        
        // Search functionality
        this.bindSearchFunctionality();
        
        // Theme toggle
        this.bindThemeToggle();
        
        // TOC controls
        this.bindTOCControls();
        
        // Font controls
        this.bindFontControls();
        
        // Fullscreen toggle
        this.bindFullscreenToggle();
        
        // Keyboard shortcuts
        this.bindKeyboardShortcuts();
        
        // Scroll events
        this.bindScrollEvents();
    }
    
    bindPrintButtons() {
        const printPdfBtn = document.getElementById('printPdfBtn');
        const printDocxBtn = document.getElementById('printDocxBtn');
        
        if (printPdfBtn) {
            printPdfBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('PDF button clicked');
                this.generatePDF();
            });
        }
        
        if (printDocxBtn) {
            printDocxBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('DOCX button clicked');
                this.generateDOCX();
            });
        }
    }
    
    bindSearchFunctionality() {
        const searchToggle = document.getElementById('searchToggle');
        const searchModal = document.getElementById('searchModal');
        const searchClose = document.getElementById('searchClose');
        const searchInput = document.getElementById('searchInput');
        
        if (searchToggle) {
            searchToggle.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Search button clicked');
                this.toggleSearch();
            });
        }
        
        if (searchClose) {
            searchClose.addEventListener('click', (e) => {
                e.preventDefault();
                this.closeSearch();
            });
        }
        
        if (searchModal) {
            searchModal.addEventListener('click', (e) => {
                if (e.target === searchModal) this.closeSearch();
            });
        }
        
        if (searchInput) {
            searchInput.addEventListener('input', (e) => this.performSearch(e.target.value));
            searchInput.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') this.closeSearch();
            });
        }
    }
    
    bindThemeToggle() {
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Theme toggle clicked');
                this.toggleTheme();
            });
        }
    }
    
    bindTOCControls() {
        const tocBtn = document.getElementById('tocBtn');
        const tocToggle = document.getElementById('tocToggle');
        
        if (tocBtn) {
            tocBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('TOC button clicked');
                this.toggleTOC();
            });
        }
        
        if (tocToggle) {
            tocToggle.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleTOC();
            });
        }
    }
    
    bindFontControls() {
        const fontDecrease = document.getElementById('fontDecrease');
        const fontIncrease = document.getElementById('fontIncrease');
        
        if (fontDecrease) {
            fontDecrease.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Font decrease clicked');
                this.decreaseFontSize();
            });
        }
        
        if (fontIncrease) {
            fontIncrease.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Font increase clicked');
                this.increaseFontSize();
            });
        }
    }
    
    bindFullscreenToggle() {
        const fullscreenBtn = document.getElementById('fullscreenBtn');
        if (fullscreenBtn) {
            fullscreenBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Fullscreen button clicked');
                this.toggleFullscreen();
            });
        }
    }
    
    bindKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));
    }
    
    bindScrollEvents() {
        window.addEventListener('scroll', () => {
            this.updateProgressBar();
            this.highlightCurrentSection();
        });
        
        window.addEventListener('resize', () => {
            this.updateReadingStats();
        });
    }
    
    generateTableOfContents() {
        const tocContent = document.getElementById('tocContent');
        const sections = document.querySelectorAll('.content-section');
        
        if (!tocContent || !sections.length) {
            console.log('TOC elements not found');
            return;
        }
        
        console.log('Generating TOC for', sections.length, 'sections');
        
        tocContent.innerHTML = '';
        this.tocItems = [];
        
        sections.forEach((section, index) => {
            const sectionTitle = section.querySelector('.section-title');
            if (!sectionTitle) return;
            
            const tocItem = document.createElement('a');
            tocItem.href = `#${section.id}`;
            tocItem.className = 'toc-item';
            tocItem.textContent = sectionTitle.textContent;
            
            tocItem.addEventListener('click', (e) => {
                e.preventDefault();
                this.scrollToSection(section.id);
                if (window.innerWidth <= 768) {
                    this.toggleTOC();
                }
            });
            
            tocContent.appendChild(tocItem);
            this.tocItems.push({
                element: tocItem,
                section: section,
                title: sectionTitle.textContent
            });
        });
        
        console.log('TOC generated with', this.tocItems.length, 'items');
    }
    
    initializeSearch() {
        const sections = document.querySelectorAll('.content-section');
        this.searchData = [];
        
        sections.forEach(section => {
            const title = section.querySelector('.section-title')?.textContent || '';
            const content = section.querySelector('.section-content')?.textContent || '';
            
            this.searchData.push({
                id: section.id,
                title: title,
                content: content,
                element: section
            });
        });
        
        console.log('Search data initialized with', this.searchData.length, 'items');
    }
    
    setupProgressTracking() {
        // Calculate estimated reading time based on word count
        const content = document.querySelector('.synopsis-content');
        if (content) {
            const wordCount = content.textContent.split(/\s+/).length;
            this.estimatedReadingTime = Math.ceil(wordCount / 200); // 200 words per minute
        }
        
        this.updateReadingStats();
    }
    
    animateCounters() {
        const counters = document.querySelectorAll('.stat-number[data-target]');
        
        const animateCounter = (counter) => {
            const target = parseInt(counter.dataset.target);
            const duration = 2000;
            const increment = target / (duration / 16);
            let current = 0;
            
            const updateCounter = () => {
                if (current < target) {
                    current += increment;
                    counter.textContent = Math.floor(current).toLocaleString();
                    requestAnimationFrame(updateCounter);
                } else {
                    counter.textContent = target.toLocaleString();
                }
            };
            
            updateCounter();
        };
        
        // Use Intersection Observer to animate when visible
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });
        
        counters.forEach(counter => observer.observe(counter));
    }
    
    // Print to PDF functionality - Simplified and robust
    generatePDF() {
        try {
            console.log('Starting PDF generation...');
            this.showLoadingIndicator('Generating PDF...');
            
            // Check if jsPDF is available
            if (typeof window.jspdf === 'undefined') {
                console.error('jsPDF library not loaded');
                this.hideLoadingIndicator();
                this.showNotification('PDF library not available. Using browser print instead.', 'warning');
                this.fallbackPrint();
                return;
            }
            
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF('p', 'mm', 'a4');
            const pageWidth = doc.internal.pageSize.getWidth();
            const pageHeight = doc.internal.pageSize.getHeight();
            const margin = 20;
            const lineHeight = 6;
            let yPosition = margin;
            
            // Helper function to add text with word wrapping
            const addText = (text, fontSize = 11, isBold = false, isTitle = false) => {
                if (yPosition + lineHeight > pageHeight - margin) {
                    doc.addPage();
                    yPosition = margin;
                }
                
                doc.setFontSize(fontSize);
                doc.setFont('helvetica', isBold ? 'bold' : 'normal');
                
                if (isTitle) {
                    doc.setTextColor(31, 184, 205); // Primary color
                } else {
                    doc.setTextColor(0, 0, 0);
                }
                
                const lines = doc.splitTextToSize(text, pageWidth - (2 * margin));
                
                lines.forEach(line => {
                    if (yPosition + lineHeight > pageHeight - margin) {
                        doc.addPage();
                        yPosition = margin;
                    }
                    doc.text(line, margin, yPosition);
                    yPosition += lineHeight;
                });
                
                yPosition += lineHeight * 0.5; // Extra spacing
            };
            
            // Cover page
            doc.setFontSize(18);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(31, 184, 205);
            
            const titleLines = doc.splitTextToSize('Design & Implementation of an Integrated Telehealth and Last-Mile Healthcare Delivery Platform', pageWidth - (2 * margin));
            titleLines.forEach(line => {
                doc.text(line, margin, yPosition);
                yPosition += 8;
            });
            
            yPosition += 10;
            doc.setFontSize(14);
            doc.setTextColor(0, 0, 0);
            doc.text('In Collaboration with Avijo Healthcare Pvt. Ltd.', margin, yPosition);
            yPosition += 20;
            
            // Student information
            doc.setFontSize(11);
            doc.setFont('helvetica', 'normal');
            addText('Student: Rahul Dangi', 11, false);
            addText('Session: 2024-2026', 11, false);
            addText('Institute: School of Computer Science, DAVV University', 11, false);
            addText('Duration: June 2025 - Present', 11, false);
            
            yPosition += 10;
            doc.addPage();
            yPosition = margin;
            
            // Content sections
            const sections = document.querySelectorAll('.content-section');
            
            sections.forEach(section => {
                const title = section.querySelector('.section-title')?.textContent || '';
                const content = section.querySelector('.section-content');
                
                if (title) {
                    addText(title, 14, true, true);
                    yPosition += 3;
                }
                
                if (content) {
                    // Extract text content, preserving basic structure
                    const paragraphs = content.querySelectorAll('p, h3, h4');
                    
                    paragraphs.forEach(p => {
                        let text = p.textContent.trim();
                        if (text && text.length > 5) { // Skip very short text elements
                            const isHeading = p.tagName === 'H3' || p.tagName === 'H4';
                            addText(text, isHeading ? 12 : 11, isHeading, false);
                            yPosition += isHeading ? 2 : 1;
                        }
                    });
                }
                
                yPosition += 8; // Section spacing
            });
            
            this.hideLoadingIndicator();
            
            // Save the PDF
            doc.save('Rahul_Dangi_MTech_Project_Synopsis.pdf');
            this.showNotification('PDF generated successfully!', 'success');
            
        } catch (error) {
            console.error('Error generating PDF:', error);
            this.hideLoadingIndicator();
            this.showNotification('Error generating PDF. Using browser print instead.', 'warning');
            this.fallbackPrint();
        }
    }
    
    // Export to DOCX functionality - Simplified
    generateDOCX() {
        try {
            console.log('Starting DOCX generation...');
            this.showLoadingIndicator('Generating DOCX...');
            
            // Check if docx library is available
            if (typeof docx === 'undefined') {
                console.error('DOCX library not loaded');
                this.hideLoadingIndicator();
                this.showNotification('DOCX library not available. Using browser print instead.', 'warning');
                this.fallbackPrint();
                return;
            }
            
            // For now, create a simple HTML-based solution
            this.createSimplifiedDOCX();
            
        } catch (error) {
            console.error('Error generating DOCX:', error);
            this.hideLoadingIndicator();
            this.showNotification('Error generating DOCX. Using browser print instead.', 'warning');
            this.fallbackPrint();
        }
    }
    
    createSimplifiedDOCX() {
        // Create a simplified Word document using HTML/RTF format
        let docContent = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>M.Tech Project Synopsis - Rahul Dangi</title>
    <style>
        body { font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.5; margin: 1in; }
        h1 { font-size: 18pt; color: #1FB8CD; text-align: center; margin-bottom: 20pt; }
        h2 { font-size: 14pt; color: #1FB8CD; margin-top: 16pt; margin-bottom: 8pt; }
        h3 { font-size: 12pt; font-weight: bold; margin-top: 12pt; margin-bottom: 6pt; }
        p { margin-bottom: 6pt; text-align: justify; }
        .center { text-align: center; }
        .student-info { margin: 20pt 0; }
    </style>
</head>
<body>
`;
        
        // Add title
        docContent += `
    <h1>Design & Implementation of an Integrated Telehealth and Last-Mile Healthcare Delivery Platform</h1>
    <p class="center"><strong>In Collaboration with Avijo Healthcare Pvt. Ltd.</strong></p>
    
    <div class="student-info center">
        <p><strong>Student:</strong> Rahul Dangi</p>
        <p><strong>Session:</strong> 2024-2026</p>
        <p><strong>Institute:</strong> School of Computer Science, DAVV University</p>
        <p><strong>Duration:</strong> June 2025 - Present</p>
    </div>
    
    <div style="page-break-before: always;"></div>
`;
        
        // Add content sections
        const sections = document.querySelectorAll('.content-section');
        sections.forEach(section => {
            const title = section.querySelector('.section-title')?.textContent || '';
            const content = section.querySelector('.section-content');
            
            if (title) {
                docContent += `<h2>${title}</h2>`;
            }
            
            if (content) {
                const paragraphs = content.querySelectorAll('p, h3, h4, ul, li');
                paragraphs.forEach(p => {
                    const text = p.textContent.trim();
                    if (text && text.length > 5) {
                        if (p.tagName === 'H3' || p.tagName === 'H4') {
                            docContent += `<h3>${text}</h3>`;
                        } else if (p.tagName === 'LI') {
                            docContent += `<p>• ${text}</p>`;
                        } else {
                            docContent += `<p>${text}</p>`;
                        }
                    }
                });
            }
        });
        
        docContent += `</body></html>`;
        
        // Create and download the file
        const blob = new Blob([docContent], { 
            type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' 
        });
        
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'Rahul_Dangi_MTech_Project_Synopsis.doc'; // Use .doc extension for better compatibility
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.hideLoadingIndicator();
        this.showNotification('Document file generated successfully!', 'success');
    }
    
    fallbackPrint() {
        // Fallback to browser print functionality
        setTimeout(() => {
            window.print();
        }, 500);
    }
    
    // Search functionality - Fixed
    toggleSearch() {
        const searchModal = document.getElementById('searchModal');
        const searchInput = document.getElementById('searchInput');
        
        console.log('Toggling search, modal element:', searchModal);
        
        if (searchModal) {
            const isActive = searchModal.classList.contains('active');
            console.log('Search modal is currently active:', isActive);
            
            if (isActive) {
                searchModal.classList.remove('active');
                console.log('Search modal closed');
            } else {
                searchModal.classList.add('active');
                console.log('Search modal opened');
                
                setTimeout(() => {
                    if (searchInput) {
                        searchInput.focus();
                        console.log('Search input focused');
                    }
                }, 100);
            }
        } else {
            console.error('Search modal element not found');
        }
    }
    
    closeSearch() {
        const searchModal = document.getElementById('searchModal');
        const searchInput = document.getElementById('searchInput');
        const searchResults = document.getElementById('searchResults');
        
        if (searchModal) {
            searchModal.classList.remove('active');
        }
        
        if (searchInput) {
            searchInput.value = '';
        }
        
        if (searchResults) {
            searchResults.innerHTML = '';
        }
        
        console.log('Search closed and cleared');
    }
    
    performSearch(query) {
        const searchResults = document.getElementById('searchResults');
        
        if (!searchResults) {
            console.error('Search results element not found');
            return;
        }
        
        if (!query.trim()) {
            searchResults.innerHTML = '';
            return;
        }
        
        console.log('Performing search for:', query);
        
        const results = this.searchData.filter(item => {
            return item.title.toLowerCase().includes(query.toLowerCase()) ||
                   item.content.toLowerCase().includes(query.toLowerCase());
        });
        
        console.log('Search results found:', results.length);
        
        if (results.length === 0) {
            searchResults.innerHTML = `
                <div class="search-result-item">
                    <div class="search-result-title">No results found</div>
                    <div class="search-result-content">Try different keywords or check your spelling.</div>
                </div>
            `;
            return;
        }
        
        searchResults.innerHTML = results.map(result => {
            const highlightedTitle = this.highlightSearchTerm(result.title, query);
            const snippet = this.createSnippet(result.content, query, 150);
            
            return `
                <div class="search-result-item" onclick="window.synopsisController.scrollToSection('${result.id}'); window.synopsisController.closeSearch();">
                    <div class="search-result-title">${highlightedTitle}</div>
                    <div class="search-result-content">${snippet}</div>
                </div>
            `;
        }).join('');
    }
    
    highlightSearchTerm(text, query) {
        if (!query.trim()) return text;
        
        const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
        return text.replace(regex, '<span class="search-highlight">$1</span>');
    }
    
    createSnippet(content, query, maxLength) {
        const queryIndex = content.toLowerCase().indexOf(query.toLowerCase());
        
        if (queryIndex === -1) {
            return content.substring(0, maxLength) + (content.length > maxLength ? '...' : '');
        }
        
        const start = Math.max(0, queryIndex - 50);
        const end = Math.min(content.length, start + maxLength);
        
        let snippet = content.substring(start, end);
        
        if (start > 0) snippet = '...' + snippet;
        if (end < content.length) snippet = snippet + '...';
        
        return this.highlightSearchTerm(snippet, query);
    }
    
    // Theme functionality - Fixed
    detectPreferredTheme() {
        if (localStorage.getItem('synopsis-theme')) {
            return localStorage.getItem('synopsis-theme') === 'dark';
        }
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    
    toggleTheme() {
        this.isDarkTheme = !this.isDarkTheme;
        console.log('Toggling theme to:', this.isDarkTheme ? 'dark' : 'light');
        this.applyTheme();
        localStorage.setItem('synopsis-theme', this.isDarkTheme ? 'dark' : 'light');
    }
    
    applyTheme() {
        const currentScheme = this.isDarkTheme ? 'dark' : 'light';
        document.body.setAttribute('data-color-scheme', currentScheme);
        console.log('Applied theme:', currentScheme);
        
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.innerHTML = this.isDarkTheme ? 
                `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="5"></circle>
                    <line x1="12" y1="1" x2="12" y2="3"></line>
                    <line x1="12" y1="21" x2="12" y2="23"></line>
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                    <line x1="1" y1="12" x2="3" y2="12"></line>
                    <line x1="21" y1="12" x2="23" y2="12"></line>
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
                </svg>` :
                `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
                </svg>`;
        }
    }
    
    // TOC functionality - Fixed
    toggleTOC() {
        const tocSidebar = document.getElementById('tocSidebar');
        const mainContent = document.querySelector('.main-content');
        const tocBtn = document.getElementById('tocBtn');
        
        console.log('Toggling TOC, sidebar element:', tocSidebar);
        
        if (tocSidebar) {
            const isActive = tocSidebar.classList.contains('active');
            console.log('TOC is currently active:', isActive);
            
            if (isActive) {
                tocSidebar.classList.remove('active');
                if (mainContent && window.innerWidth > 768) {
                    mainContent.classList.remove('toc-open');
                }
                if (tocBtn) {
                    tocBtn.classList.remove('active');
                }
                console.log('TOC closed');
            } else {
                tocSidebar.classList.add('active');
                if (mainContent && window.innerWidth > 768) {
                    mainContent.classList.add('toc-open');
                }
                if (tocBtn) {
                    tocBtn.classList.add('active');
                }
                console.log('TOC opened');
            }
        } else {
            console.error('TOC sidebar element not found');
        }
    }
    
    // Font size controls - Fixed
    increaseFontSize() {
        const sizes = ['normal', 'large', 'extra-large'];
        const currentIndex = sizes.indexOf(this.currentFontSize);
        
        if (currentIndex < sizes.length - 1) {
            this.setFontSize(sizes[currentIndex + 1]);
            this.showNotification(`Font size increased to ${sizes[currentIndex + 1]}`, 'info');
        } else {
            this.showNotification('Maximum font size reached', 'info');
        }
    }
    
    decreaseFontSize() {
        const sizes = ['small', 'normal', 'large', 'extra-large'];
        const currentIndex = sizes.indexOf(this.currentFontSize);
        
        if (currentIndex > 0) {
            this.setFontSize(sizes[currentIndex - 1]);
            this.showNotification(`Font size decreased to ${sizes[currentIndex - 1]}`, 'info');
        } else {
            this.showNotification('Minimum font size reached', 'info');
        }
    }
    
    setFontSize(size) {
        const body = document.body;
        
        console.log('Setting font size to:', size);
        
        // Remove existing font size classes
        body.classList.remove('font-small', 'font-normal', 'font-large', 'font-extra-large');
        
        // Add new font size class
        body.classList.add(`font-${size}`);
        
        this.currentFontSize = size;
        localStorage.setItem('synopsis-font-size', size);
    }
    
    // Fullscreen functionality - Fixed
    toggleFullscreen() {
        this.isFullscreen = !this.isFullscreen;
        console.log('Toggling fullscreen mode:', this.isFullscreen);
        
        const body = document.body;
        const fullscreenBtn = document.getElementById('fullscreenBtn');
        
        if (this.isFullscreen) {
            body.classList.add('fullscreen-mode');
            if (fullscreenBtn) {
                fullscreenBtn.innerHTML = `
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"></path>
                    </svg>
                    Exit Reading Mode
                `;
            }
            this.showNotification('Entered reading mode. Press Escape to exit.', 'info');
        } else {
            body.classList.remove('fullscreen-mode');
            if (fullscreenBtn) {
                fullscreenBtn.innerHTML = `
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"></path>
                    </svg>
                    Reading Mode
                `;
            }
            this.showNotification('Exited reading mode', 'info');
        }
    }
    
    // Progress tracking - Enhanced
    updateProgressBar() {
        const progressBar = document.getElementById('progressBar');
        if (!progressBar) return;
        
        const windowHeight = window.innerHeight;
        const documentHeight = document.documentElement.scrollHeight - windowHeight;
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        this.readingProgress = Math.min(100, Math.max(0, (scrollTop / documentHeight) * 100));
        progressBar.style.width = `${this.readingProgress}%`;
        
        // Update reading progress in TOC
        const progressElement = document.getElementById('readingProgress');
        if (progressElement) {
            progressElement.textContent = `${Math.round(this.readingProgress)}%`;
        }
    }
    
    highlightCurrentSection() {
        const sections = document.querySelectorAll('.content-section');
        const scrollTop = window.pageYOffset + 100; // Offset for sticky header
        
        let currentSection = null;
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionBottom = sectionTop + section.offsetHeight;
            
            if (scrollTop >= sectionTop && scrollTop < sectionBottom) {
                currentSection = section;
            }
        });
        
        // Update TOC highlighting
        this.tocItems.forEach(item => {
            item.element.classList.remove('active');
            if (currentSection && item.section === currentSection) {
                item.element.classList.add('active');
            }
        });
    }
    
    updateReadingStats() {
        const estimatedTimeElement = document.getElementById('estimatedTime');
        if (estimatedTimeElement) {
            estimatedTimeElement.textContent = `${this.estimatedReadingTime} min`;
        }
    }
    
    scrollToSection(sectionId) {
        const section = document.getElementById(sectionId);
        if (section) {
            const offset = 80; // Account for sticky header
            const sectionTop = section.offsetTop - offset;
            
            window.scrollTo({
                top: sectionTop,
                behavior: 'smooth'
            });
            
            console.log('Scrolled to section:', sectionId);
        }
    }
    
    // Keyboard shortcuts
    handleKeyboardShortcuts(e) {
        // Don't trigger shortcuts if user is typing in an input
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
            return;
        }
        
        switch(e.key) {
            case '/':
                e.preventDefault();
                this.toggleSearch();
                break;
            case 'Escape':
                e.preventDefault();
                this.closeSearch();
                if (this.isFullscreen) {
                    this.toggleFullscreen();
                }
                break;
            case 't':
            case 'T':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    this.toggleTOC();
                }
                break;
            case 'f':
            case 'F':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    this.toggleFullscreen();
                }
                break;
            case 'd':
            case 'D':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    this.toggleTheme();
                }
                break;
            case '=':
            case '+':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    this.increaseFontSize();
                }
                break;
            case '-':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    this.decreaseFontSize();
                }
                break;
        }
    }
    
    // Utility functions
    showLoadingIndicator(message = 'Loading...') {
        // Remove existing overlay if any
        this.hideLoadingIndicator();
        
        // Create loading overlay
        const overlay = document.createElement('div');
        overlay.id = 'loadingOverlay';
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 9999;
            color: white;
            font-family: var(--font-family-base);
        `;
        
        overlay.innerHTML = `
            <div style="text-align: center;">
                <div style="
                    width: 40px;
                    height: 40px;
                    border: 4px solid rgba(255, 255, 255, 0.3);
                    border-top: 4px solid white;
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                    margin: 0 auto 20px auto;
                "></div>
                <div style="font-size: 16px;">${message}</div>
            </div>
            <style>
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
            </style>
        `;
        
        document.body.appendChild(overlay);
    }
    
    hideLoadingIndicator() {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay && overlay.parentNode) {
            document.body.removeChild(overlay);
        }
    }
    
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : type === 'warning' ? '#ff9800' : '#2196F3'};
            color: white;
            padding: 16px 24px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
            z-index: 10001;
            font-family: var(--font-family-base);
            font-size: 14px;
            max-width: 400px;
            animation: slideInRight 0.3s ease-out;
        `;
        
        notification.innerHTML = `
            ${message}
            <style>
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOutRight {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            </style>
        `;
        
        document.body.appendChild(notification);
        
        // Auto remove after 4 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.animation = 'slideOutRight 0.3s ease-out';
                setTimeout(() => {
                    if (notification.parentNode) {
                        document.body.removeChild(notification);
                    }
                }, 300);
            }
        }, 4000);
    }
    
    setupBasicEventListeners() {
        // Fallback event listeners with basic functionality
        const printPdfBtn = document.getElementById('printPdfBtn');
        const printDocxBtn = document.getElementById('printDocxBtn');
        
        if (printPdfBtn) {
            printPdfBtn.addEventListener('click', () => {
                console.log('PDF fallback - using print');
                window.print();
            });
        }
        
        if (printDocxBtn) {
            printDocxBtn.addEventListener('click', () => {
                console.log('DOCX fallback - using print');  
                window.print();
            });
        }
    }
    
    // Public API methods
    printPDF() {
        this.generatePDF();
    }
    
    exportDOCX() {
        this.generateDOCX();
    }
    
    search(query) {
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.value = query;
            this.toggleSearch();
            this.performSearch(query);
        }
    }
    
    goToSection(sectionId) {
        this.scrollToSection(sectionId);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing Synopsis Controller...');
    
    try {
        window.synopsisController = new SynopsisController();
        
        // Load saved preferences
        const savedFontSize = localStorage.getItem('synopsis-font-size') || 'normal';
        if (window.synopsisController.setFontSize) {
            window.synopsisController.setFontSize(savedFontSize);
        }
        
        console.log('✅ Synopsis Controller initialized successfully');
        console.log('🔧 Available keyboard shortcuts:');
        console.log('   / : Open search');
        console.log('   Ctrl+T : Toggle table of contents');
        console.log('   Ctrl+F : Toggle fullscreen mode');
        console.log('   Ctrl+D : Toggle dark/light theme');
        console.log('   Ctrl+/Ctrl- : Increase/decrease font size');
        console.log('   Escape : Close modals');
        
        // Test basic functionality
        setTimeout(() => {
            console.log('Testing basic functionality...');
            const testElements = {
                'PDF Button': document.getElementById('printPdfBtn'),
                'DOCX Button': document.getElementById('printDocxBtn'),
                'Search Button': document.getElementById('searchToggle'),
                'Theme Button': document.getElementById('themeToggle'),
                'TOC Button': document.getElementById('tocBtn'),
                'Search Modal': document.getElementById('searchModal'),
                'TOC Sidebar': document.getElementById('tocSidebar')
            };
            
            Object.entries(testElements).forEach(([name, element]) => {
                if (element) {
                    console.log(`✅ ${name} found and ready`);
                } else {
                    console.warn(`⚠️ ${name} not found`);
                }
            });
        }, 1000);
        
    } catch (error) {
        console.error('Error initializing Synopsis Controller:', error);
        
        // Fallback functionality
        console.log('Setting up fallback functionality...');
        document.addEventListener('click', (e) => {
            if (e.target.id === 'printPdfBtn' || e.target.id === 'printDocxBtn') {
                console.log('Fallback print triggered');
                window.print();
            }
        });
    }
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (!document.hidden && window.synopsisController) {
        // Update progress when user returns to tab
        window.synopsisController.updateProgressBar();
        window.synopsisController.highlightCurrentSection();
    }
});

// Handle browser back/forward buttons
window.addEventListener('popstate', () => {
    if (window.synopsisController) {
        window.synopsisController.highlightCurrentSection();
    }
});

// Export for external use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SynopsisController;
}