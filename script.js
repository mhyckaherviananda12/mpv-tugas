// =============================================
// MechaLab — Circuit Studio
// Main Application Logic
// =============================================

// Initialize Lucide icons
document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    initApp();
});

// ===== APPLICATION STATE =====
const state = {
    components: [],
    wires: [],
    nextId: 1,
    selectedComponent: null,
    selectedWire: null,
    currentTool: 'select',
    zoom: 1,
    panX: 0,
    panY: 0,
    isPanning: false,
    panStartX: 0,
    panStartY: 0,
    dragOffsetX: 0,
    dragOffsetY: 0,
    isDragging: false,
    wiringFrom: null,
    wiringStartPort: null,
    mouseX: 0,
    mouseY: 0,
    isSimulating: false,
    simulationInterval: null,
    activeConsoleTab: 'serial',
    activeFile: 'main.ino',
    files: {}
};

// ===== COMPONENT DEFINITIONS =====
const COMPONENT_DEFS = {
    'arduino-uno': {
        name: 'Arduino Uno',
        width: 120,
        height: 80,
        icon: (w, h) => `<svg width="${w}" height="${h}" viewBox="0 0 60 40"><rect x="2" y="2" width="56" height="36" rx="4" fill="#0e1525" stroke="#354570" stroke-width="1.5"/><rect x="16" y="0" width="28" height="10" rx="2" fill="#0e1525" stroke="#354570" stroke-width="1"/><circle cx="20" cy="20" r="5" fill="none" stroke="#2563eb" stroke-width="0.8"/><rect x="38" y="12" width="12" height="8" rx="1" fill="#1a2035" stroke="#354570" stroke-width="0.5"/><text x="30" y="34" text-anchor="middle" font-size="4" fill="#5a6a88" font-family="Inter">UNO</text></svg>`,
        ports: [
            { id: 'd0', name: 'D0', side: 'left', offset: 0.15 },
            { id: 'd1', name: 'D1', side: 'left', offset: 0.30 },
            { id: 'd2', name: 'D2', side: 'left', offset: 0.45 },
            { id: 'd3', name: 'D3', side: 'left', offset: 0.60 },
            { id: 'd4', name: 'D4', side: 'left', offset: 0.75 },
            { id: '5v', name: '5V', side: 'right', offset: 0.15 },
            { id: 'gnd', name: 'GND', side: 'right', offset: 0.30 },
            { id: 'a0', name: 'A0', side: 'right', offset: 0.45 },
            { id: 'a1', name: 'A1', side: 'right', offset: 0.60 },
            { id: 'a2', name: 'A2', side: 'right', offset: 0.75 },
        ]
    },
    'esp32': {
        name: 'ESP32',
        width: 100,
        height: 70,
        icon: (w, h) => `<svg width="${w}" height="${h}" viewBox="0 0 50 35"><rect x="2" y="6" width="46" height="27" rx="3" fill="#0e1525" stroke="#354570" stroke-width="1.5"/><rect x="14" y="0" width="22" height="10" rx="2" fill="#0e1525" stroke="#354570" stroke-width="0.8"/><text x="25" y="24" text-anchor="middle" font-size="5" fill="#5a6a88" font-family="Inter">ESP32</text></svg>`,
        ports: [
            { id: 'gpio0', name: 'GPIO0', side: 'left', offset: 0.2 },
            { id: 'gpio2', name: 'GPIO2', side: 'left', offset: 0.4 },
            { id: 'gpio4', name: 'GPIO4', side: 'left', offset: 0.6 },
            { id: 'gpio5', name: 'GPIO5', side: 'left', offset: 0.8 },
            { id: '3v3', name: '3V3', side: 'right', offset: 0.2 },
            { id: 'gnd', name: 'GND', side: 'right', offset: 0.4 },
            { id: 'gpio12', name: 'GPIO12', side: 'right', offset: 0.6 },
            { id: 'gpio14', name: 'GPIO14', side: 'right', offset: 0.8 },
        ]
    },
    'led': {
        name: 'LED',
        width: 50,
        height: 50,
        icon: (w, h) => `<svg width="${w}" height="${h}" viewBox="0 0 50 50"><polygon points="15,10 35,25 15,40" fill="none" stroke="#ef4444" stroke-width="1.8"/><line x1="35" y1="10" x2="35" y2="40" stroke="#ef4444" stroke-width="1.8"/><line x1="38" y1="7" x2="44" y2="1" stroke="#ef4444" stroke-width="1" opacity="0.7"/><line x1="40" y1="10" x2="46" y2="4" stroke="#ef4444" stroke-width="1" opacity="0.7"/></svg>`,
        ports: [
            { id: 'anode', name: '+', side: 'left', offset: 0.5 },
            { id: 'cathode', name: '-', side: 'right', offset: 0.5 },
        ]
    },
    'resistor': {
        name: 'Resistor',
        width: 70,
        height: 35,
        icon: (w, h) => `<svg width="${w}" height="${h}" viewBox="0 0 70 35"><polyline points="8,17 15,17 19,7 27,27 35,7 43,27 51,7 55,17 62,17" fill="none" stroke="#eab308" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
        ports: [
            { id: 'p1', name: '1', side: 'left', offset: 0.5 },
            { id: 'p2', name: '2', side: 'right', offset: 0.5 },
        ]
    },
    'push-button': {
        name: 'Push Button',
        width: 55,
        height: 45,
        icon: (w, h) => `<svg width="${w}" height="${h}" viewBox="0 0 55 45"><line x1="5" y1="22" x2="17" y2="22" stroke="#22c55e" stroke-width="1.5"/><line x1="37" y1="22" x2="50" y2="22" stroke="#22c55e" stroke-width="1.5"/><line x1="17" y1="22" x2="22" y2="13" stroke="#22c55e" stroke-width="1.5"/><line x1="22" y1="13" x2="32" y2="13" stroke="#22c55e" stroke-width="1.5"/><line x1="32" y1="13" x2="37" y2="22" stroke="#22c55e" stroke-width="1.5"/><circle cx="17" cy="22" r="2.5" fill="#0e1525" stroke="#22c55e" stroke-width="1"/><circle cx="37" cy="22" r="2.5" fill="#0e1525" stroke="#22c55e" stroke-width="1"/></svg>`,
        ports: [
            { id: 'a', name: 'A', side: 'left', offset: 0.5 },
            { id: 'b', name: 'B', side: 'right', offset: 0.5 },
        ]
    },
    'ultrasonic': {
        name: 'HC-SR04',
        width: 90,
        height: 55,
        icon: (w, h) => `<svg width="${w}" height="${h}" viewBox="0 0 90 55"><rect x="5" y="5" width="80" height="45" rx="4" fill="#0e1525" stroke="#354570" stroke-width="1.5"/><circle cx="30" cy="27" r="10" fill="none" stroke="#354570" stroke-width="1.2"/><circle cx="30" cy="27" r="5" fill="none" stroke="#354570" stroke-width="0.8"/><circle cx="60" cy="27" r="10" fill="none" stroke="#354570" stroke-width="1.2"/><circle cx="60" cy="27" r="5" fill="none" stroke="#354570" stroke-width="0.8"/><text x="45" y="50" text-anchor="middle" font-size="4" fill="#4a5a78" font-family="Inter">HC-SR04</text></svg>`,
        ports: [
            { id: 'vcc', name: 'VCC', side: 'top', offset: 0.2 },
            { id: 'trig', name: 'Trig', side: 'left', offset: 0.5 },
            { id: 'echo', name: 'Echo', side: 'right', offset: 0.5 },
            { id: 'gnd', name: 'GND', side: 'bottom', offset: 0.2 },
        ]
    },
    'dht11': {
        name: 'DHT11',
        width: 60,
        height: 60,
        icon: (w, h) => `<svg width="${w}" height="${h}" viewBox="0 0 60 60"><rect x="10" y="5" width="40" height="50" rx="4" fill="#0e1525" stroke="#354570" stroke-width="1.5"/><text x="30" y="30" text-anchor="middle" font-size="7" fill="#5a6a88" font-family="Inter" font-weight="500">DHT</text><text x="30" y="39" text-anchor="middle" font-size="5" fill="#4a5a78" font-family="Inter">11</text></svg>`,
        ports: [
            { id: 'vcc', name: 'VCC', side: 'left', offset: 0.25 },
            { id: 'data', name: 'DATA', side: 'left', offset: 0.5 },
            { id: 'gnd', name: 'GND', side: 'left', offset: 0.75 },
        ]
    },
    'servo': {
        name: 'Servo Motor',
        width: 80,
        height: 60,
        icon: (w, h) => `<svg width="${w}" height="${h}" viewBox="0 0 80 60"><rect x="5" y="12" width="55" height="36" rx="4" fill="#0e1525" stroke="#354570" stroke-width="1.5"/><circle cx="42" cy="30" r="10" fill="none" stroke="#354570" stroke-width="1"/><circle cx="42" cy="30" r="3" fill="#253050"/><line x1="64" y1="22" x2="64" y2="38" stroke="#354570" stroke-width="3" stroke-linecap="round"/><text x="30" y="35" text-anchor="middle" font-size="4.5" fill="#4a5a78" font-family="Inter">SERVO</text></svg>`,
        ports: [
            { id: 'vcc', name: 'VCC', side: 'bottom', offset: 0.3 },
            { id: 'gnd', name: 'GND', side: 'bottom', offset: 0.5 },
            { id: 'signal', name: 'PWM', side: 'bottom', offset: 0.7 },
        ]
    },
    'relay': {
        name: 'Relay Module',
        width: 75,
        height: 55,
        icon: (w, h) => `<svg width="${w}" height="${h}" viewBox="0 0 75 55"><rect x="5" y="5" width="65" height="45" rx="4" fill="#0e1525" stroke="#354570" stroke-width="1.5"/><line x1="18" y1="14" x2="18" y2="42" stroke="#c678dd" stroke-width="1.2"/><line x1="28" y1="14" x2="28" y2="42" stroke="#c678dd" stroke-width="1.2"/><circle cx="50" cy="20" r="3" fill="none" stroke="#eab308" stroke-width="1"/><line x1="53" y1="18" x2="60" y2="15" stroke="#eab308" stroke-width="1.2"/><text x="37" y="50" text-anchor="middle" font-size="4" fill="#4a5a78" font-family="Inter">RELAY</text></svg>`,
        ports: [
            { id: 'vcc', name: 'VCC', side: 'left', offset: 0.25 },
            { id: 'gnd', name: 'GND', side: 'left', offset: 0.5 },
            { id: 'in', name: 'IN', side: 'left', offset: 0.75 },
            { id: 'com', name: 'COM', side: 'right', offset: 0.35 },
            { id: 'no', name: 'NO', side: 'right', offset: 0.65 },
        ]
    },
    'oled': {
        name: 'OLED Display',
        width: 80,
        height: 60,
        icon: (w, h) => `<svg width="${w}" height="${h}" viewBox="0 0 80 60"><rect x="5" y="3" width="70" height="54" rx="4" fill="#0e1525" stroke="#354570" stroke-width="1.5"/><rect x="12" y="10" width="56" height="30" rx="2" fill="#0a0e16" stroke="#1a2540" stroke-width="1"/><text x="40" y="28" text-anchor="middle" font-size="6" fill="#22c55e" font-family="JetBrains Mono" opacity="0.5">OLED</text><line x1="20" y1="48" x2="60" y2="48" stroke="#253050" stroke-width="0.8"/></svg>`,
        ports: [
            { id: 'vcc', name: 'VCC', side: 'left', offset: 0.25 },
            { id: 'gnd', name: 'GND', side: 'left', offset: 0.5 },
            { id: 'scl', name: 'SCL', side: 'left', offset: 0.75 },
            { id: 'sda', name: 'SDA', side: 'right', offset: 0.5 },
        ]
    }
};

// ===== CODE FILES =====
const defaultFiles = {
    'main.ino': `// MechaLab Project — Arduino Blink Demo
// Controls an LED with a push button

const int ledPin = 13;
const int btnPin = 2;
const int sensorPin = A0;

int btnState = 0;
int sensorValue = 0;

void setup() {
  Serial.begin(9600);
  pinMode(ledPin, OUTPUT);
  pinMode(btnPin, INPUT_PULLUP);
  pinMode(sensorPin, INPUT);
  Serial.println("System initialized");
}

void loop() {
  btnState = digitalRead(btnPin);
  sensorValue = analogRead(sensorPin);

  if (btnState == LOW) {
    digitalWrite(ledPin, HIGH);
    Serial.println("LED ON");
  } else {
    digitalWrite(ledPin, LOW);
    Serial.println("LED OFF");
  }

  Serial.print("Sensor: ");
  Serial.println(sensorValue);

  delay(500);
}`,
    'config.h': `#ifndef CONFIG_H
#define CONFIG_H

// Pin Configuration
#define PIN_LED    13
#define PIN_BTN    2
#define PIN_SENSOR A0
#define PIN_SERVO  9

// Constants
#define BAUD_RATE  9600
#define DELAY_MS   500

// Thresholds
#define SENSOR_THRESHOLD 512
#define SERVO_MIN_ANGLE  0
#define SERVO_MAX_ANGLE  180

#endif`
};

state.files = { ...defaultFiles };

// ===== INITIALIZATION =====
function initApp() {
    setupDragAndDrop();
    setupWorkspaceEvents();
    setupToolButtons();
    setupZoomControls();
    setupCodeEditor();
    setupConsoleInput();
    setupKeyboardShortcuts();
    setupSearch();

    // Add some default components
    addComponentToWorkspace('arduino-uno', 280, 180);
    addComponentToWorkspace('led', 520, 195);
    addComponentToWorkspace('resistor', 520, 270);
    addComponentToWorkspace('push-button', 280, 310);

    // Add default wires
    setTimeout(() => {
        createWire(getPortCenter(findPort('comp-1', 'd3')), getPortCenter(findPort('comp-2', 'anode')), '#2563eb');
        createWire(getPortCenter(findPort('comp-2', 'cathode')), getPortCenter(findPort('comp-3', 'p1')), '#eab308');
        createWire(getPortCenter(findPort('comp-1', 'gnd')), getPortCenter(findPort('comp-3', 'p2')), '#4a5a78');
        createWire(getPortCenter(findPort('comp-1', 'd0')), getPortCenter(findPort('comp-4', 'a')), '#22c55e');
        renderWires();
    }, 100);

    updateStatusBar();
}

// ===== COMPONENT MANAGEMENT =====
function addComponentToWorkspace(type, x, y) {
    const def = COMPONENT_DEFS[type];
    if (!def) return;

    const id = 'comp-' + state.nextId++;
    const comp = {
        id,
        type,
        x: snapToGrid(x),
        y: snapToGrid(y),
        name: def.name
    };
    state.components.push(comp);
    renderComponent(comp);
    updateStatusBar();
    return comp;
}

function renderComponent(comp) {
    const def = COMPONENT_DEFS[comp.type];
    const layer = document.getElementById('components-layer');

    const el = document.createElement('div');
    el.className = 'workspace-component';
    el.id = comp.id;
    el.style.left = comp.x + 'px';
    el.style.top = comp.y + 'px';

    // Component body
    const body = document.createElement('div');
    body.className = 'comp-body';
    body.innerHTML = def.icon(def.width, def.height);
    const label = document.createElement('div');
    label.className = 'comp-label';
    label.textContent = def.name;
    body.appendChild(label);
    el.appendChild(body);

    // Ports
    def.ports.forEach(portDef => {
        const port = document.createElement('div');
        port.className = 'comp-port';
        port.dataset.compId = comp.id;
        port.dataset.portId = portDef.id;

        // Position port on edge
        let px, py;
        if (portDef.side === 'left') {
            px = -5;
            py = portDef.offset * def.height;
        } else if (portDef.side === 'right') {
            px = def.width - 5;
            py = portDef.offset * def.height;
        } else if (portDef.side === 'top') {
            px = portDef.offset * def.width;
            py = -5;
        } else if (portDef.side === 'bottom') {
            px = portDef.offset * def.width;
            py = def.height - 5;
        }
        port.style.left = px + 'px';
        port.style.top = py + 'px';

        // Port label
        const plabel = document.createElement('span');
        plabel.className = 'port-label';
        plabel.textContent = portDef.name;
        if (portDef.side === 'left') plabel.style.left = '-26px';
        else if (portDef.side === 'right') plabel.style.left = '14px';
        else if (portDef.side === 'top') { plabel.style.left = '-5px'; plabel.style.top = '-14px'; }
        else { plabel.style.left = '-5px'; plabel.style.top = '14px'; }
        port.appendChild(plabel);

        // Port click for wiring
        port.addEventListener('mousedown', (e) => {
            e.stopPropagation();
            if (state.currentTool === 'wire' || state.currentTool === 'select') {
                startWiring(comp.id, portDef.id, e);
            }
        });

        el.appendChild(port);
    });

    // Component drag
    body.addEventListener('mousedown', (e) => {
        if (e.target.classList.contains('comp-port') || e.target.classList.contains('port-label')) return;
        e.stopPropagation();
        selectComponent(comp.id);
        state.isDragging = true;
        state.dragOffsetX = e.clientX - comp.x * state.zoom - state.panX;
        state.dragOffsetY = e.clientY - comp.y * state.zoom - state.panY;
        el.style.cursor = 'grabbing';
    });

    layer.appendChild(el);
}

function selectComponent(compId) {
    // Deselect previous
    document.querySelectorAll('.workspace-component.selected').forEach(el => el.classList.remove('selected'));
    state.selectedComponent = compId;
    const el = document.getElementById(compId);
    if (el) el.classList.add('selected');
}

function deselectAll() {
    document.querySelectorAll('.workspace-component.selected').forEach(el => el.classList.remove('selected'));
    state.selectedComponent = null;
}

function deleteSelected() {
    if (state.selectedComponent) {
        const id = state.selectedComponent;
        state.components = state.components.filter(c => c.id !== id);
        state.wires = state.wires.filter(w => w.from.compId !== id && w.to.compId !== id);
        const el = document.getElementById(id);
        if (el) el.remove();
        renderWires();
        state.selectedComponent = null;
        updateStatusBar();
    }
}

// ===== WIRING =====
let tempWireStart = null;

function startWiring(compId, portId, event) {
    const portCenter = getPortCenter(findPort(compId, portId));
    if (!portCenter) return;

    if (state.wiringFrom) {
        // Complete the wire
        const from = state.wiringFrom;
        const to = { compId, portId };

        if (from.compId !== to.compId) {
            createWire(
                getPortCenter(findPort(from.compId, from.portId)),
                getPortCenter(findPort(to.compId, to.portId)),
                '#2563eb'
            );
            renderWires();
        }
        state.wiringFrom = null;
        document.getElementById('preview-wire-svg').innerHTML = '';

        // Deactivate all ports
        document.querySelectorAll('.comp-port.active').forEach(p => p.classList.remove('active'));
    } else {
        // Start wire
        state.wiringFrom = { compId, portId };
        // Activate port
        document.querySelectorAll('.comp-port.active').forEach(p => p.classList.remove('active'));
        const portEl = document.querySelector(`.comp-port[data-comp-id="${compId}"][data-port-id="${portId}"]`);
        if (portEl) portEl.classList.add('active');
    }
}

function findPort(compId, portId) {
    return { compId, portId };
}

function getPortCenter(portRef) {
    const portEl = document.querySelector(`.comp-port[data-comp-id="${portRef.compId}"][data-port-id="${portRef.portId}"]`);
    if (!portEl) return null;

    const comp = state.components.find(c => c.id === portRef.compId);
    if (!comp) return null;

    const def = COMPONENT_DEFS[comp.type];
    const portDef = def.ports.find(p => p.id === portRef.portId);
    if (!portDef) return null;

    let x = comp.x;
    let y = comp.y;
    if (portDef.side === 'left') { y += portDef.offset * def.height; }
    else if (portDef.side === 'right') { x += def.width; y += portDef.offset * def.height; }
    else if (portDef.side === 'top') { x += portDef.offset * def.width; }
    else if (portDef.side === 'bottom') { x += portDef.offset * def.width; y += def.height; }

    return { x, y };
}

function createWire(from, to, color) {
    if (!from || !to) return;
    const wire = {
        id: 'wire-' + Date.now(),
        from: state.wiringFrom || {},
        to: {},
        fromPos: from,
        toPos: to,
        color: color || '#2563eb'
    };
    // Fix: store actual directions
    state.wires.push(wire);
}

function renderWires() {
    const svg = document.getElementById('wires-svg');
    svg.innerHTML = '';

    state.wires.forEach(wire => {
        // Update positions based on current component positions
        const fromComp = state.components.find(c => c.id === wire.from.compId);
        const toComp = state.components.find(c => c.id === wire.to.compId);

        let fromPos, toPos;
        if (fromComp) {
            fromPos = getPortCenter(findPort(wire.from.compId, wire.from.portId));
        } else {
            fromPos = wire.fromPos;
        }
        if (toComp) {
            toPos = getPortCenter(findPort(wire.to.compId, wire.to.portId));
        } else {
            toPos = wire.toPos;
        }

        if (!fromPos || !toPos) return;

        // Create smooth bezier path
        const midX = (fromPos.x + toPos.x) / 2;
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        const d = `M ${fromPos.x} ${fromPos.y} C ${midX} ${fromPos.y}, ${midX} ${toPos.y}, ${toPos.x} ${toPos.y}`;
        path.setAttribute('d', d);
        path.setAttribute('class', 'wire-path');
        path.setAttribute('stroke', wire.color);
        path.dataset.wireId = wire.id;

        // Wire junction dots
        const circle1 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle1.setAttribute('cx', fromPos.x);
        circle1.setAttribute('cy', fromPos.y);
        circle1.setAttribute('r', '3');
        circle1.setAttribute('class', 'wire-junction');
        circle1.setAttribute('fill', wire.color);

        const circle2 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle2.setAttribute('cx', toPos.x);
        circle2.setAttribute('cy', toPos.y);
        circle2.setAttribute('r', '3');
        circle2.setAttribute('class', 'wire-junction');
        circle2.setAttribute('fill', wire.color);

        svg.appendChild(path);
        svg.appendChild(circle1);
        svg.appendChild(circle2);

        updateStatusBar();
    });
}

// ===== DRAG AND DROP FROM SIDEBAR =====
function setupDragAndDrop() {
    // Sidebar components
    document.querySelectorAll('.sidebar-component').forEach(el => {
        el.addEventListener('dragstart', (e) => {
            el.classList.add('dragging');
            e.dataTransfer.setData('component-type', el.dataset.type);
            e.dataTransfer.effectAllowed = 'copy';
        });
        el.addEventListener('dragend', (e) => {
            el.classList.remove('dragging');
        });
    });

    // Workspace drop target
    const viewport = document.getElementById('workspace-viewport');
    viewport.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
    });
    viewport.addEventListener('drop', (e) => {
        e.preventDefault();
        const type = e.dataTransfer.getData('component-type');
        if (!type) return;

        const rect = viewport.getBoundingClientRect();
        const x = (e.clientX - rect.left - state.panX) / state.zoom;
        const y = (e.clientY - rect.top - state.panY) / state.zoom;

        addComponentToWorkspace(type, x - 40, y - 25);
    });
}

// ===== WORKSPACE EVENTS =====
function setupWorkspaceEvents() {
    const viewport = document.getElementById('workspace-viewport');
    const canvas = document.getElementById('workspace-canvas');

    // Mouse events on viewport
    viewport.addEventListener('mousedown', (e) => {
        if (e.target === viewport || e.target === canvas || e.target.tagName === 'svg') {
            deselectAll();
            // Start panning
            state.isPanning = true;
            state.panStartX = e.clientX - state.panX;
            state.panStartY = e.clientY - state.panY;
            viewport.style.cursor = 'grabbing';
        }
    });

    document.addEventListener('mousemove', (e) => {
        const rect = viewport.getBoundingClientRect();
        state.mouseX = Math.round((e.clientX - rect.left - state.panX) / state.zoom);
        state.mouseY = Math.round((e.clientY - rect.top - state.panY) / state.zoom);
        document.getElementById('cursor-pos').textContent = `X: ${state.mouseX} Y: ${state.mouseY}`;

        // Panning
        if (state.isPanning) {
            state.panX = e.clientX - state.panStartX;
            state.panY = e.clientY - state.panStartY;
            updateCanvasTransform();
        }

        // Dragging component
        if (state.isDragging && state.selectedComponent) {
            const comp = state.components.find(c => c.id === state.selectedComponent);
            if (comp) {
                comp.x = snapToGrid((e.clientX - state.dragOffsetX - (state.panX / state.zoom)) * (1 / state.zoom));
                comp.y = snapToGrid((e.clientY - state.dragOffsetY - (state.panY / state.zoom)) * (1 / state.zoom));
                const el = document.getElementById(comp.id);
                if (el) {
                    el.style.left = comp.x + 'px';
                    el.style.top = comp.y + 'px';
                }
                renderWires();
            }
        }

        // Wire preview
        if (state.wiringFrom) {
            const fromPos = getPortCenter(findPort(state.wiringFrom.compId, state.wiringFrom.portId));
            if (fromPos) {
                const toX = state.mouseX;
                const toY = state.mouseY;
                const midX = (fromPos.x + toX) / 2;
                const previewSvg = document.getElementById('preview-wire-svg');
                previewSvg.innerHTML = `<path d="M ${fromPos.x} ${fromPos.y} C ${midX} ${fromPos.y}, ${midX} ${toY}, ${toX} ${toY}" stroke="#2563eb" stroke-width="1.5" fill="none" stroke-dasharray="4 4" opacity="0.6"/><circle cx="${fromPos.x}" cy="${fromPos.y}" r="3" fill="#2563eb"/>`;
            }
        }
    });

    document.addEventListener('mouseup', (e) => {
        state.isPanning = false;
        state.isDragging = false;
        viewport.style.cursor = 'crosshair';
    });

    // Zoom with mouse wheel
    viewport.addEventListener('wheel', (e) => {
        e.preventDefault();
        const delta = e.deltaY > 0 ? 0.9 : 1.1;
        const newZoom = Math.max(0.2, Math.min(3, state.zoom * delta));

        // Zoom toward cursor
        const rect = viewport.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        const worldX = (mouseX - state.panX) / state.zoom;
        const worldY = (mouseY - state.panY) / state.zoom;

        state.zoom = newZoom;
        state.panX = mouseX - worldX * state.zoom;
        state.panY = mouseY - worldY * state.zoom;

        updateCanvasTransform();
        document.getElementById('zoom-level').textContent = Math.round(state.zoom * 100) + '%';
    });

    // Escape to cancel wiring
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            state.wiringFrom = null;
            document.getElementById('preview-wire-svg').innerHTML = '';
            document.querySelectorAll('.comp-port.active').forEach(p => p.classList.remove('active'));
        }
    });
}

function updateCanvasTransform() {
    const canvas = document.getElementById('workspace-canvas');
    canvas.style.transform = `translate(${state.panX}px, ${state.panY}px) scale(${state.zoom})`;
    canvas.style.transformOrigin = '0 0';
}

// ===== TOOL BUTTONS =====
function setupToolButtons() {
    const tools = ['select', 'wire', 'delete'];
    tools.forEach(tool => {
        const btn = document.getElementById('tool-' + tool);
        if (btn) {
            btn.addEventListener('click', () => {
                state.currentTool = tool;
                tools.forEach(t => {
                    document.getElementById('tool-' + t)?.classList.toggle('active', t === tool);
                });
                const viewport = document.getElementById('workspace-viewport');
                viewport.style.cursor = tool === 'wire' ? 'crosshair' : tool === 'delete' ? 'not-allowed' : 'default';
            });
        }
    });

    // Delete
    document.getElementById('tool-delete')?.addEventListener('click', deleteSelected);

    // Undo/Redo (visual only)
    document.getElementById('btn-undo')?.addEventListener('click', () => {
        showToast('Undo');
    });
    document.getElementById('btn-redo')?.addEventListener('click', () => {
        showToast('Redo');
    });
}

function setupZoomControls() {
    document.getElementById('btn-zoom-in')?.addEventListener('click', () => {
        state.zoom = Math.min(3, state.zoom * 1.2);
        updateCanvasTransform();
        document.getElementById('zoom-level').textContent = Math.round(state.zoom * 100) + '%';
    });
    document.getElementById('btn-zoom-out')?.addEventListener('click', () => {
        state.zoom = Math.max(0.2, state.zoom * 0.8);
        updateCanvasTransform();
        document.getElementById('zoom-level').textContent = Math.round(state.zoom * 100) + '%';
    });
    document.getElementById('btn-zoom-fit')?.addEventListener('click', () => {
        state.zoom = 1;
        state.panX = 0;
        state.panY = 0;
        updateCanvasTransform();
        document.getElementById('zoom-level').textContent = '100%';
    });
}

// ===== CODE EDITOR =====
function setupCodeEditor() {
    const textarea = document.getElementById('code-textarea');
    const highlight = document.getElementById('code-highlight');
    const lineNumbers = document.getElementById('line-numbers');

    // Set initial content
    textarea.value = state.files[state.activeFile];
    updateHighlight();
    updateLineNumbers();

    textarea.addEventListener('input', () => {
        state.files[state.activeFile] = textarea.value;
        updateHighlight();
        updateLineNumbers();
    });

    textarea.addEventListener('scroll', () => {
        highlight.scrollTop = textarea.scrollTop;
        highlight.scrollLeft = textarea.scrollLeft;
        lineNumbers.scrollTop = textarea.scrollTop;
    });

    textarea.addEventListener('keydown', (e) => {
        // Tab key
        if (e.key === 'Tab') {
            e.preventDefault();
            const start = textarea.selectionStart;
            const end = textarea.selectionEnd;
            textarea.value = textarea.value.substring(0, start) + '  ' + textarea.value.substring(end);
            textarea.selectionStart = textarea.selectionEnd = start + 2;
            state.files[state.activeFile] = textarea.value;
            updateHighlight();
            updateLineNumbers();
        }
    });

    // Run simulation
    document.getElementById('btn-run')?.addEventListener('click', runSimulation);
    document.getElementById('btn-simulate-nav')?.addEventListener('click', runSimulation);
    document.getElementById('btn-upload')?.addEventListener('click', uploadCode);

    // Clear console
    document.getElementById('btn-clear-console')?.addEventListener('click', clearConsole);
}

function updateHighlight() {
    const textarea = document.getElementById('code-textarea');
    const highlight = document.getElementById('code-highlight');
    highlight.innerHTML = highlightSyntax(textarea.value);
}

function updateLineNumbers() {
    const textarea = document.getElementById('code-textarea');
    const lineNumbers = document.getElementById('line-numbers');
    const lines = textarea.value.split('\n').length;
    lineNumbers.innerHTML = Array.from({ length: lines }, (_, i) => i + 1).join('<br>');
}

function highlightSyntax(code) {
    // Escape HTML
    let html = code
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    // Comments (single-line)
    html = html.replace(/(\/\/.*$)/gm, '<span class="syntax-comment">$1</span>');

    // Multi-line comments
    html = html.replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="syntax-comment">$1</span>');

    // Preprocessor directives
    html = html.replace(/(#[\w]+(?=\s|$))/g, '<span class="syntax-preprocessor">$1</span>');

    // Strings
    html = html.replace(/("(?:[^"\\]|\\.)*")/g, '<span class="syntax-string">$1</span>');

    // Numbers
    html = html.replace(/\b(\d+\.?\d*[fFdD]?)\b/g, '<span class="syntax-number">$1</span>');

    // Keywords
    const keywords = ['void', 'int', 'float', 'double', 'char', 'bool', 'byte', 'long', 'short', 'unsigned', 'signed', 'const', 'static', 'volatile', 'extern', 'return', 'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'break', 'continue', 'default', 'sizeof', 'typedef', 'struct', 'class', 'new', 'delete', 'true', 'false', 'nullptr', 'NULL', 'define', 'include'];
    keywords.forEach(kw => {
        const re = new RegExp('\\b(' + kw + ')\\b', 'g');
        html = html.replace(re, '<span class="syntax-keyword">$1</span>');
    });

    // Arduino built-in functions
    const builtins = ['setup', 'loop', 'pinMode', 'digitalWrite', 'digitalRead', 'analogWrite', 'analogRead', 'delay', 'millis', 'micros', 'Serial', 'begin', 'println', 'print', 'available', 'read', 'map', 'constrain', 'min', 'max', 'abs', 'pow', 'sqrt', 'sin', 'cos', 'tan', 'random', 'randomSeed', 'attachInterrupt', 'detachInterrupt', 'interrupts', 'noInterrupts', 'tone', 'noTone', 'pulseIn', 'shiftOut', 'shiftIn', 'Wire', 'beginTransmission', 'endTransmission', 'requestFrom', 'send', 'write', 'onReceive', 'onRequest'];
    builtins.forEach(fn => {
        const re = new RegExp('\\b(' + fn + ')\\b', 'g');
        html = html.replace(re, '<span class="syntax-builtin">$1</span>');
    });

    // Types / Constant-like
    const constants = ['HIGH', 'LOW', 'INPUT', 'OUTPUT', 'INPUT_PULLUP', 'LED_BUILTIN', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5'];
    constants.forEach(c => {
        const re = new RegExp('\\b(' + c + ')\\b', 'g');
        html = html.replace(re, '<span class="syntax-constant">$1</span>');
    });

    // Lines
    html = html.replace(/\n/g, '\n');
    return html;
}

function switchFile(filename) {
    state.activeFile = filename;
    document.querySelectorAll('.editor-tab').forEach(t => t.classList.toggle('active', t.dataset.file === filename));
    document.getElementById('current-file-name').textContent = filename;
    const textarea = document.getElementById('code-textarea');
    textarea.value = state.files[filename] || '';
    updateHighlight();
    updateLineNumbers();
}

// ===== CONSOLE =====
function addConsoleMessage(message, type = 'info', tab = 'serial') {
    const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
    const outputIds = {
        serial: 'serial-output',
        debug: 'debug-output'
    };
    const outputId = outputIds[tab];
    if (!outputId) return;

    const output = document.getElementById(outputId);
    if (!output) return;

    const line = document.createElement('div');
    line.className = `console-line ${type}`;
    line.innerHTML = `<span class="time">${timestamp}</span> ${escapeHtml(message)}`;
    output.appendChild(line);
    output.scrollTop = output.scrollHeight;
}

function switchConsoleTab(tab) {
    state.activeConsoleTab = tab;
    document.querySelectorAll('.console-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
    document.querySelectorAll('.console-content').forEach(c => c.classList.toggle('active', c.id === 'console-' + tab));
}

function clearConsole() {
    ['serial-output', 'debug-output'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = '';
    });
    addConsoleMessage('Console cleared', 'muted', 'serial');
}

function setupConsoleInput() {
    const input = document.getElementById('serial-input');
    if (input) {
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && input.value.trim()) {
                addConsoleMessage('> ' + input.value, 'data', 'serial');
                input.value = '';
            }
        });
    }
}

// ===== SIMULATION =====
function runSimulation() {
    if (state.isSimulating) {
        stopSimulation();
        return;
    }

    state.isSimulating = true;
    const runBtn = document.getElementById('btn-run');
    const navSimBtn = document.getElementById('btn-simulate-nav');
    if (runBtn) {
        runBtn.innerHTML = '<i data-lucide="square" class="w-3.5 h-3.5"></i> Stop';
        lucide.createIcons();
    }
    if (navSimBtn) {
        navSimBtn.innerHTML = '<i data-lucide="square" class="w-3.5 h-3.5"></i> <span class="hidden sm:inline">Stop</span>';
        lucide.createIcons();
    }

    addConsoleMessage('Compiling sketch...', 'info', 'serial');
    addConsoleMessage('Checking component connections...', 'muted', 'debug');

    setTimeout(() => {
        addConsoleMessage('Sketch compiled successfully', 'info', 'serial');
        addConsoleMessage('Components: ' + state.components.map(c => c.name).join(', '), 'muted', 'debug');
        addConsoleMessage('Upload starting...', 'info', 'serial');
    }, 500);

    setTimeout(() => {
        addConsoleMessage('=== Simulation Started ===', 'data', 'serial');
        addConsoleMessage('Baud rate: 9600', 'muted', 'debug');

        // Start generating simulated data
        let cycle = 0;
        state.simulationInterval = setInterval(() => {
            const ledOn = Math.random() > 0.5;
            const sensorVal = Math.floor(200 + Math.random() * 600);
            const temp = (22 + Math.random() * 8).toFixed(1);
            const humidity = (40 + Math.random() * 30).toFixed(1);
            const distance = (5 + Math.random() * 30).toFixed(1);

            if (cycle % 2 === 0) {
                addConsoleMessage(ledOn ? 'LED ON' : 'LED OFF', 'data', 'serial');
                addConsoleMessage('Sensor: ' + sensorVal, 'muted', 'serial');
            }

            if (cycle % 3 === 0) {
                addConsoleMessage(`Temp: ${temp}°C | Humidity: ${humidity}% | Distance: ${distance}cm`, 'muted', 'debug');
            }

            // Update sensor cards
            updateSensorCards(temp, humidity, distance, Math.floor(Math.random() * 180));

            // Visual feedback on LED
            const ledComp = state.components.find(c => c.type === 'led');
            if (ledComp) {
                const ledEl = document.getElementById(ledComp.id);
                if (ledEl) {
                    const svgEl = ledEl.querySelector('.comp-body svg polygon');
                    if (svgEl) {
                        svgEl.setAttribute('fill', ledOn ? '#ef444455' : 'none');
                        svgEl.setAttribute('stroke', '#ef4444');
                    }
                }
            }

            cycle++;
        }, 500);
    }, 1200);
}

function stopSimulation() {
    state.isSimulating = false;
    if (state.simulationInterval) {
        clearInterval(state.simulationInterval);
        state.simulationInterval = null;
    }

    const runBtn = document.getElementById('btn-run');
    const navSimBtn = document.getElementById('btn-simulate-nav');
    if (runBtn) {
        runBtn.innerHTML = '<i data-lucide="play" class="w-3.5 h-3.5"></i> Simulate';
        lucide.createIcons();
    }
    if (navSimBtn) {
        navSimBtn.innerHTML = '<i data-lucide="play" class="w-3.5 h-3.5"></i> <span class="hidden sm:inline">Simulate</span>';
        lucide.createIcons();
    }

    addConsoleMessage('=== Simulation Stopped ===', 'warn', 'serial');

    // Reset LED
    const ledComp = state.components.find(c => c.type === 'led');
    if (ledComp) {
        const ledEl = document.getElementById(ledComp.id);
        if (ledEl) {
            const svgEl = ledEl.querySelector('.comp-body svg polygon');
            if (svgEl) svgEl.setAttribute('fill', 'none');
        }
    }
}

function uploadCode() {
    addConsoleMessage('Uploading to Arduino Uno...', 'info', 'serial');
    setTimeout(() => addConsoleMessage('Writing firmware...', 'muted', 'serial'), 300);
    setTimeout(() => addConsoleMessage('Verifying...', 'muted', 'serial'), 700);
    setTimeout(() => addConsoleMessage('Upload complete!', 'data', 'serial'), 1000);
}

function updateSensorCards(temp, humidity, distance, angle) {
    const cards = document.querySelectorAll('.sensor-card');
    if (cards[0]) cards[0].querySelector('.text-lg').innerHTML = `${temp}<span class="text-xs text-[#5a6a88]">°C</span>`;
    if (cards[1]) cards[1].querySelector('.text-lg').innerHTML = `${humidity}<span class="text-xs text-[#5a6a88]">%</span>`;
    if (cards[2]) cards[2].querySelector('.text-lg').innerHTML = `${distance}<span class="text-xs text-[#5a6a88]">cm</span>`;
    if (cards[3]) cards[3].querySelector('.text-lg').innerHTML = `${angle}<span class="text-xs text-[#5a6a88]">°</span>`;
}

// ===== SEARCH =====
function setupSearch() {
    const searchInput = document.getElementById('component-search');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            document.querySelectorAll('.sidebar-component').forEach(comp => {
                const name = comp.querySelector('span').textContent.toLowerCase();
                comp.style.display = name.includes(query) ? '' : 'none';
            });
            // Show all categories if searching
            document.querySelectorAll('.component-category').forEach(cat => {
                if (query) {
                    cat.classList.remove('collapsed');
                }
            });
        });
    }
}

// ===== KEYBOARD SHORTCUTS =====
function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') return;

        if (e.key === 'Delete' || e.key === 'Backspace') {
            deleteSelected();
        }
        if (e.key === 'v') {
            document.getElementById('tool-select')?.click();
        }
        if (e.key === 'w') {
            document.getElementById('tool-wire')?.click();
        }
        if (e.key === 'Escape') {
            deselectAll();
            state.currentTool = 'select';
            document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
            document.getElementById('tool-select')?.classList.add('active');
        }
    });
}

// ===== UTILITIES =====
function snapToGrid(value, gridSize = 20) {
    return Math.round(value / gridSize) * gridSize;
}

function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function updateStatusBar() {
    const compCount = document.getElementById('comp-count');
    const wireCount = document.getElementById('wire-count');
    if (compCount) compCount.textContent = 'Components: ' + state.components.length;
    if (wireCount) wireCount.textContent = 'Wires: ' + state.wires.length;
}

function showToast(message) {
    // Simple toast notification
    const toast = document.createElement('div');
    toast.className = 'fixed bottom-4 right-4 bg-[#1a2238] text-[#c8d0e0] text-xs px-4 py-2 rounded-lg border border-[#1e2740] shadow-lg z-[1000] transition-opacity';
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 1500);
}
