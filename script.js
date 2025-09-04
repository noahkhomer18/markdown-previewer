// Markdown to HTML Previewer JavaScript

class MarkdownPreviewer {
    constructor() {
        this.editor = document.getElementById('markdown-editor');
        this.preview = document.getElementById('html-preview');
        this.clearBtn = document.getElementById('clear-btn');
        this.copyBtn = document.getElementById('copy-btn');
        
        this.initializeMarked();
        this.bindEvents();
        this.loadSampleContent();
    }
    
    initializeMarked() {
        // Configure marked.js options
        marked.setOptions({
            breaks: true,           // Convert \n to <br>
            gfm: true,             // GitHub Flavored Markdown
            sanitize: false,       // Allow HTML (be careful with user input)
            smartLists: true,      // Better list handling
            smartypants: true,     // Smart quotes and dashes
            tables: true,          // Enable tables
            pedantic: false,       // Don't be pedantic about markdown
            headerIds: true,       // Add IDs to headers
            mangle: false          // Don't mangle email addresses
        });
        
        // Add custom renderer for better styling
        const renderer = new marked.Renderer();
        
        // Custom table rendering
        renderer.table = function(header, body) {
            return `<div class="table-wrapper">
                <table class="markdown-table">
                    <thead>${header}</thead>
                    <tbody>${body}</tbody>
                </table>
            </div>`;
        };
        
        // Custom code block rendering
        renderer.code = function(code, language) {
            const validLang = language && language.match(/^[a-zA-Z0-9_+-]+$/);
            const langClass = validLang ? `language-${language}` : '';
            return `<pre class="code-block"><code class="${langClass}">${this.options.sanitize ? this.options.sanitize(code) : code}</code></pre>`;
        };
        
        // Custom blockquote rendering
        renderer.blockquote = function(quote) {
            return `<blockquote class="markdown-blockquote">${quote}</blockquote>`;
        };
        
        marked.setOptions({ renderer });
    }
    
    bindEvents() {
        // Live preview on input
        this.editor.addEventListener('input', () => {
            this.updatePreview();
        });
        
        // Clear button
        this.clearBtn.addEventListener('click', () => {
            this.clearEditor();
        });
        
        // Copy HTML button
        this.copyBtn.addEventListener('click', () => {
            this.copyHTML();
        });
        
        // Keyboard shortcuts
        this.editor.addEventListener('keydown', (e) => {
            this.handleKeyboardShortcuts(e);
        });
        
        // Auto-resize textarea
        this.editor.addEventListener('input', () => {
            this.autoResize();
        });
    }
    
    updatePreview() {
        const markdownText = this.editor.value;
        
        if (markdownText.trim() === '') {
            this.showWelcomeMessage();
            return;
        }
        
        try {
            const htmlContent = marked.parse(markdownText);
            this.preview.innerHTML = htmlContent;
            this.addSyntaxHighlighting();
        } catch (error) {
            this.preview.innerHTML = `
                <div class="error-message">
                    <h3>⚠️ Parsing Error</h3>
                    <p>There was an error parsing your markdown:</p>
                    <pre>${error.message}</pre>
                </div>
            `;
        }
    }
    
    showWelcomeMessage() {
        this.preview.innerHTML = `
            <div class="welcome-message">
                <h2>Welcome to the Markdown Previewer</h2>
                <p>Start typing in the editor on the left to see your markdown rendered as HTML here.</p>
                <div class="features">
                    <h3>Supported Features:</h3>
                    <ul>
                        <li>Headers (H1-H6)</li>
                        <li>Bold and italic text</li>
                        <li>Lists (ordered and unordered)</li>
                        <li>Links and images</li>
                        <li>Code blocks and inline code</li>
                        <li>Blockquotes</li>
                        <li>Horizontal rules</li>
                        <li>Tables</li>
                    </ul>
                </div>
            </div>
        `;
    }
    
    clearEditor() {
        if (confirm('Are you sure you want to clear the editor?')) {
            this.editor.value = '';
            this.updatePreview();
            this.editor.focus();
        }
    }
    
    async copyHTML() {
        const markdownText = this.editor.value;
        
        if (markdownText.trim() === '') {
            alert('Nothing to copy! Please add some markdown content first.');
            return;
        }
        
        try {
            const htmlContent = marked.parse(markdownText);
            await navigator.clipboard.writeText(htmlContent);
            
            // Visual feedback
            const originalText = this.copyBtn.textContent;
            this.copyBtn.textContent = 'Copied!';
            this.copyBtn.classList.add('copied');
            
            setTimeout(() => {
                this.copyBtn.textContent = originalText;
                this.copyBtn.classList.remove('copied');
            }, 2000);
            
        } catch (error) {
            console.error('Failed to copy HTML:', error);
            alert('Failed to copy HTML to clipboard. Please try again.');
        }
    }
    
    handleKeyboardShortcuts(e) {
        // Ctrl/Cmd + Enter to focus preview
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            this.preview.focus();
            this.preview.scrollIntoView({ behavior: 'smooth' });
        }
        
        // Ctrl/Cmd + K to clear
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            this.clearEditor();
        }
        
        // Tab handling for better markdown editing
        if (e.key === 'Tab') {
            e.preventDefault();
            const start = this.editor.selectionStart;
            const end = this.editor.selectionEnd;
            const value = this.editor.value;
            
            // Insert 2 spaces at cursor position
            this.editor.value = value.substring(0, start) + '  ' + value.substring(end);
            this.editor.selectionStart = this.editor.selectionEnd = start + 2;
        }
    }
    
    autoResize() {
        this.editor.style.height = 'auto';
        this.editor.style.height = Math.max(400, this.editor.scrollHeight) + 'px';
    }
    
    addSyntaxHighlighting() {
        // Simple syntax highlighting for code blocks
        const codeBlocks = this.preview.querySelectorAll('pre code');
        codeBlocks.forEach(block => {
            const code = block.textContent;
            const language = block.className.match(/language-(\w+)/);
            
            if (language) {
                block.innerHTML = this.highlightCode(code, language[1]);
            }
        });
    }
    
    highlightCode(code, language) {
        // Basic syntax highlighting for common languages
        const keywords = {
            javascript: ['function', 'const', 'let', 'var', 'if', 'else', 'for', 'while', 'return', 'true', 'false', 'null', 'undefined'],
            python: ['def', 'class', 'if', 'else', 'elif', 'for', 'while', 'import', 'from', 'return', 'True', 'False', 'None'],
            html: ['html', 'head', 'body', 'div', 'span', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'a', 'img', 'ul', 'ol', 'li'],
            css: ['color', 'background', 'margin', 'padding', 'border', 'width', 'height', 'display', 'position', 'float']
        };
        
        if (!keywords[language]) {
            return code;
        }
        
        let highlighted = code;
        keywords[language].forEach(keyword => {
            const regex = new RegExp(`\\b${keyword}\\b`, 'g');
            highlighted = highlighted.replace(regex, `<span class="keyword">${keyword}</span>`);
        });
        
        return highlighted;
    }
    
    loadSampleContent() {
        // Load some sample markdown content
        const sampleMarkdown = `# Welcome to Markdown Previewer

This is a **live markdown editor** where you can see your changes in real-time.

## Features

- **Real-time preview** - See changes instantly
- **Modern interface** - Clean, professional design
- **Responsive layout** - Works on all devices
- **Keyboard shortcuts** - Efficient editing

### Examples

**Bold text** and *italic text*

> This is a blockquote. Perfect for highlighting important information or quotes.

\`\`\`javascript
// Code blocks with syntax highlighting
function greet(name) {
    return \`Hello, \${name}!\`;
}

console.log(greet('World'));
\`\`\`

#### Lists

1. First item
2. Second item
3. Third item

- Unordered item
- Another item
- And another

#### Links

[Visit GitHub](https://github.com)

---

**Start writing your markdown above!**`;

        this.editor.value = sampleMarkdown;
        this.updatePreview();
    }
}

// Initialize the previewer when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new MarkdownPreviewer();
});

// Add some additional CSS for syntax highlighting
const style = document.createElement('style');
style.textContent = `
    .keyword {
        color: #d73a49;
        font-weight: bold;
    }
    
    .error-message {
        background: #ffe6e6;
        border: 1px solid #ffcccc;
        border-radius: 8px;
        padding: 20px;
        color: #d73a49;
    }
    
    .error-message pre {
        background: #f8f8f8;
        padding: 10px;
        border-radius: 4px;
        margin-top: 10px;
        font-size: 0.9em;
    }
    
    .table-wrapper {
        overflow-x: auto;
        margin: 20px 0;
    }
    
    .markdown-table {
        width: 100%;
        border-collapse: collapse;
        border: 1px solid #ddd;
    }
    
    .markdown-table th,
    .markdown-table td {
        border: 1px solid #ddd;
        padding: 12px;
        text-align: left;
    }
    
    .markdown-table th {
        background: #f8f9fa;
        font-weight: 600;
    }
    
    .markdown-table tr:nth-child(even) {
        background: #f8f9fa;
    }
    
    .code-block {
        background: #2c3e50;
        color: #ecf0f1;
        padding: 20px;
        border-radius: 8px;
        overflow-x: auto;
        margin: 20px 0;
    }
    
    .markdown-blockquote {
        border-left: 4px solid #4facfe;
        background: #f8f9fa;
        margin: 20px 0;
        padding: 15px 20px;
        color: #555;
        font-style: italic;
    }
`;
document.head.appendChild(style);
