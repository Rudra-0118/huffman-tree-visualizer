// Node class for Huffman Tree
class HuffmanNode {
    constructor(char, freq, left = null, right = null) {
        this.char = char;
        this.freq = freq;
        this.left = left;
        this.right = right;
        this.isLeaf = !left && !right;
        this.id = Math.random().toString(36).substr(2, 9);
    }
}

// MinHeap for priority queue
class MinHeap {
    constructor() {
        this.heap = [];
    }

    push(node) {
        this.heap.push(node);
        this.bubbleUp(this.heap.length - 1);
    }

    pop() {
        if (this.heap.length === 0) return null;
        if (this.heap.length === 1) return this.heap.pop();

        const min = this.heap[0];
        this.heap[0] = this.heap.pop();
        this.bubbleDown(0);
        return min;
    }

    bubbleUp(index) {
        while (index > 0) {
            const parentIndex = Math.floor((index - 1) / 2);
            if (this.heap[index].freq >= this.heap[parentIndex].freq) break;
            [this.heap[index], this.heap[parentIndex]] = [this.heap[parentIndex], this.heap[index]];
            index = parentIndex;
        }
    }

    bubbleDown(index) {
        while (true) {
            let minIndex = index;
            const leftIndex = 2 * index + 1;
            const rightIndex = 2 * index + 2;

            if (leftIndex < this.heap.length && this.heap[leftIndex].freq < this.heap[minIndex].freq) {
                minIndex = leftIndex;
            }
            if (rightIndex < this.heap.length && this.heap[rightIndex].freq < this.heap[minIndex].freq) {
                minIndex = rightIndex;
            }

            if (minIndex === index) break;
            [this.heap[index], this.heap[minIndex]] = [this.heap[minIndex], this.heap[index]];
            index = minIndex;
        }
    }

    size() {
        return this.heap.length;
    }

    getAll() {
        return [...this.heap];
    }
}

// Main Application
class HuffmanTreeApp {
    constructor() {
        this.frequencies = {};
        this.steps = [];
        this.currentStep = 0;
        this.huffmanCodes = {};
        this.canvas = document.getElementById('tree-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        document.getElementById('build-btn').addEventListener('click', () => this.buildHuffmanTree());
        document.getElementById('reset-btn').addEventListener('click', () => this.reset());
        document.getElementById('next-step-btn').addEventListener('click', () => this.nextStep());
        document.getElementById('prev-step-btn').addEventListener('click', () => this.prevStep());
    }

    reset() {
        this.frequencies = {};
        this.steps = [];
        this.currentStep = 0;
        this.huffmanCodes = {};
        
        document.getElementById('frequency-section').style.display = 'none';
        document.getElementById('visualization-section').style.display = 'none';
        document.getElementById('codes-section').style.display = 'none';
        
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    calculateFrequencies(text) {
        this.frequencies = {};
        for (let char of text) {
            this.frequencies[char] = (this.frequencies[char] || 0) + 1;
        }
        return this.frequencies;
    }

    displayFrequencies() {
        const container = document.getElementById('frequency-table');
        container.innerHTML = '';
        
        const sortedFreqs = Object.entries(this.frequencies).sort((a, b) => b[1] - a[1]);
        
        sortedFreqs.forEach(([char, freq]) => {
            const item = document.createElement('div');
            item.className = 'freq-item';
            
            const charDisplay = char === ' ' ? 'SPACE' : char;
            item.innerHTML = `
                <div class="freq-char">${charDisplay}</div>
                <div class="freq-count">Frequency: ${freq}</div>
            `;
            container.appendChild(item);
        });
    }

    buildHuffmanTree() {
        const text = document.getElementById('input-text').value.trim();
        
        if (!text) {
            alert('Please enter some text!');
            return;
        }

        this.reset();
        this.calculateFrequencies(text);
        this.displayFrequencies();
        
        document.getElementById('frequency-section').style.display = 'block';
        document.getElementById('visualization-section').style.display = 'block';

        this.generateSteps();
        this.currentStep = 0;
        this.showStep(0);
    }

    generateSteps() {
        this.steps = [];
        const heap = new MinHeap();

        // Step 0: Initial nodes
        for (let [char, freq] of Object.entries(this.frequencies)) {
            heap.push(new HuffmanNode(char, freq));
        }

        this.steps.push({
            description: 'Initial leaf nodes created for each unique character',
            nodes: heap.getAll(),
            heap: heap.getAll(),
            highlighting: [],
            root: null
        });

        // Build tree step by step
        while (heap.size() > 1) {
            // Step: Highlight two minimum nodes
            const beforeMerge = heap.getAll();
            const min1 = heap.pop();
            const min2 = heap.pop();
            
            this.steps.push({
                description: `Finding two nodes with smallest frequencies: '${min1.char || 'Internal'}' (${min1.freq}) and '${min2.char || 'Internal'}' (${min2.freq})`,
                nodes: beforeMerge,
                heap: beforeMerge,
                highlighting: [min1.id, min2.id],
                root: null
            });

            // Step: Merge nodes
            const merged = new HuffmanNode(null, min1.freq + min2.freq, min1, min2);
            
            this.steps.push({
                description: `Merging nodes: Creating parent with frequency ${merged.freq}`,
                nodes: [...beforeMerge.filter(n => n.id !== min1.id && n.id !== min2.id), merged],
                heap: [...beforeMerge.filter(n => n.id !== min1.id && n.id !== min2.id)],
                highlighting: [merged.id],
                root: merged,
                merged: true
            });

            heap.push(merged);
        }

        // Final step: Complete tree
        const root = heap.pop();
        this.steps.push({
            description: 'Huffman tree construction complete!',
            nodes: [root],
            heap: [],
            highlighting: [],
            root: root,
            complete: true
        });

        // Generate Huffman codes
        this.huffmanCodes = {};
        this.generateCodes(root, '');
    }

    generateCodes(node, code) {
        if (!node) return;
        
        if (node.isLeaf) {
            this.huffmanCodes[node.char] = code || '0';
            return;
        }
        
        this.generateCodes(node.left, code + '0');
        this.generateCodes(node.right, code + '1');
    }

    showStep(stepIndex) {
        if (stepIndex < 0 || stepIndex >= this.steps.length) return;
        
        this.currentStep = stepIndex;
        const step = this.steps[stepIndex];
        
        document.getElementById('step-counter').textContent = `Step ${stepIndex + 1} of ${this.steps.length}`;
        document.getElementById('step-description').textContent = step.description;
        
        document.getElementById('prev-step-btn').disabled = stepIndex === 0;
        document.getElementById('next-step-btn').disabled = stepIndex === this.steps.length - 1;
        
        this.drawTree(step);
        
        if (step.complete) {
            this.displayHuffmanCodes();
            document.getElementById('codes-section').style.display = 'block';
        } else {
            document.getElementById('codes-section').style.display = 'none';
        }
    }

    nextStep() {
        if (this.currentStep < this.steps.length - 1) {
            this.showStep(this.currentStep + 1);
        }
    }

    prevStep() {
        if (this.currentStep > 0) {
            this.showStep(this.currentStep - 1);
        }
    }

    drawTree(step) {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        if (step.root) {
            // Draw the tree structure
            this.drawNode(ctx, step.root, this.canvas.width / 2, 50, this.canvas.width / 4, step.highlighting);
        } else {
            // Draw individual nodes in a grid
            this.drawNodesGrid(ctx, step.nodes, step.highlighting);
        }
    }

    drawNodesGrid(ctx, nodes, highlighting) {
        const nodeWidth = 80;
        const nodeHeight = 60;
        const gap = 20;
        const nodesPerRow = Math.floor((this.canvas.width - 40) / (nodeWidth + gap));
        
        nodes.forEach((node, index) => {
            const row = Math.floor(index / nodesPerRow);
            const col = index % nodesPerRow;
            const x = 40 + col * (nodeWidth + gap) + nodeWidth / 2;
            const y = 50 + row * (nodeHeight + gap + 20);
            
            const isHighlighted = highlighting.includes(node.id);
            
            if (node.isLeaf) {
                this.drawLeafNode(ctx, x, y, node.char, node.freq, isHighlighted);
            } else {
                this.drawInternalNode(ctx, x, y, node.freq, isHighlighted);
            }
        });
    }

    drawNode(ctx, node, x, y, offset, highlighting) {
        if (!node) return;
        
        const isHighlighted = highlighting.includes(node.id);
        
        if (node.left) {
            const childX = x - offset;
            const childY = y + 100;
            
            // Draw line
            ctx.strokeStyle = '#1f2937';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x, y + 20);
            ctx.lineTo(childX, childY - 20);
            ctx.stroke();
            
            // Draw '0' label
            ctx.fillStyle = '#1f2937';
            ctx.font = 'bold 14px Arial';
            ctx.fillText('0', (x + childX) / 2 - 10, (y + childY) / 2);
            
            this.drawNode(ctx, node.left, childX, childY, offset / 2, highlighting);
        }
        
        if (node.right) {
            const childX = x + offset;
            const childY = y + 100;
            
            // Draw line
            ctx.strokeStyle = '#1f2937';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x, y + 20);
            ctx.lineTo(childX, childY - 20);
            ctx.stroke();
            
            // Draw '1' label
            ctx.fillStyle = '#1f2937';
            ctx.font = 'bold 14px Arial';
            ctx.fillText('1', (x + childX) / 2 + 10, (y + childY) / 2);
            
            this.drawNode(ctx, node.right, childX, childY, offset / 2, highlighting);
        }
        
        // Draw the node itself
        if (node.isLeaf) {
            this.drawLeafNode(ctx, x, y, node.char, node.freq, isHighlighted);
        } else {
            this.drawInternalNode(ctx, x, y, node.freq, isHighlighted);
        }
    }

    drawLeafNode(ctx, x, y, char, freq, highlighted) {
        const width = 60;
        const height = 50;
        
        // Draw rectangle
        ctx.fillStyle = highlighted ? '#f97316' : '#2563eb';
        ctx.strokeStyle = '#1f2937';
        ctx.lineWidth = 2;
        
        ctx.beginPath();
        ctx.roundRect(x - width/2, y - height/2, width, height, 8);
        ctx.fill();
        ctx.stroke();
        
        // Draw text
        ctx.fillStyle = 'white';
        ctx.font = 'bold 18px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        const displayChar = char === ' ' ? 'SP' : char;
        ctx.fillText(displayChar, x, y - 8);
        
        ctx.font = '12px Arial';
        ctx.fillText(`(${freq})`, x, y + 10);
    }

    drawInternalNode(ctx, x, y, freq, highlighted) {
        const radius = 30;
        
        // Draw circle
        ctx.fillStyle = highlighted ? '#f97316' : '#16a34a';
        ctx.strokeStyle = '#1f2937';
        ctx.lineWidth = 2;
        
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        // Draw frequency
        ctx.fillStyle = 'white';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(freq.toString(), x, y);
    }

    displayHuffmanCodes() {
        const container = document.getElementById('codes-table');
        
        const sortedCodes = Object.entries(this.huffmanCodes).sort((a, b) => {
            return this.frequencies[b[0]] - this.frequencies[a[0]];
        });
        
        let html = `
            <table>
                <thead>
                    <tr>
                        <th>Character</th>
                        <th>Frequency</th>
                        <th>Huffman Code</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        sortedCodes.forEach(([char, code]) => {
            const displayChar = char === ' ' ? 'SPACE' : char;
            html += `
                <tr>
                    <td>${displayChar}</td>
                    <td>${this.frequencies[char]}</td>
                    <td>${code}</td>
                </tr>
            `;
        });
        
        html += `
                </tbody>
            </table>
        `;
        
        container.innerHTML = html;
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new HuffmanTreeApp();
});