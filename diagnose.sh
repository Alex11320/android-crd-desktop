#!/bin/bash

echo "=========================================="
echo "Android-CRD Diagnostic Tool"
echo "=========================================="
echo ""

# System Information
echo "=== System Information ==="
echo "OS: $(cat /etc/os-release | grep PRETTY_NAME | cut -d= -f2 | tr -d '\"')"
echo "Kernel: $(uname -r)"
echo "Architecture: $(uname -m)"
echo ""

# Check required commands
echo "=== Required Commands ==="
commands=("node" "npm" "python3" "pip" "adb" "fastboot" "electron")
for cmd in "${commands[@]}"; do
    if command -v $cmd &> /dev/null; then
        version=$($cmd --version 2>&1 | head -n1)
        echo "✓ $cmd: $version"
    else
        echo "✗ $cmd: NOT FOUND"
    fi
done
echo ""

# Check Node.js version
echo "=== Node.js Environment ==="
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -ge 20 ]; then
        echo "✓ Node.js version: $(node --version) (OK)"
    else
        echo "✗ Node.js version: $(node --version) (Need 20+)"
    fi
else
    echo "✗ Node.js not installed"
fi
echo ""

# Check Python version
echo "=== Python Environment ==="
if command -v python3 &> /dev/null; then
    PYTHON_VERSION=$(python3 --version | cut -d' ' -f2 | cut -d'.' -f1,2)
    if [ "${PYTHON_VERSION/./}" -ge 311 ]; then
        echo "✓ Python version: $(python3 --version) (OK)"
    else
        echo "✗ Python version: $(python3 --version) (Need 3.11+)"
    fi
else
    echo "✗ Python not installed"
fi

# Check Python packages
VENV_PIP="src/python/venv/bin/pip"
if [ -f "$VENV_PIP" ]; then
    echo "✓ Virtual environment found: src/python/venv"
    PIP_CMD="$VENV_PIP"
elif command -v pip3 &> /dev/null; then
    PIP_CMD="pip3"
elif command -v pip &> /dev/null; then
    PIP_CMD="pip"
else
    PIP_CMD=""
fi

if [ -n "$PIP_CMD" ]; then
    echo ""
    echo "Python packages (via $PIP_CMD):"
    packages=("fastapi" "uvicorn" "pydantic" "requests")
    for pkg in "${packages[@]}"; do
        if $PIP_CMD list 2>/dev/null | grep -i "^$pkg " &> /dev/null; then
            echo "  ✓ $pkg"
        else
            echo "  ✗ $pkg (not installed)"
        fi
    done
else
    echo "✗ pip not found"
fi
echo ""

# Check user groups
echo "=== User Groups ==="
echo "Current user: $USER"
echo "Groups: $(groups $USER)"
if groups $USER | grep -q adbusers; then
    echo "✓ User is in adbusers group"
else
    echo "✗ User NOT in adbusers group (needed for device access)"
fi
echo ""

# Check udev rules
echo "=== Android Device Access ==="
if [ -f /etc/udev/rules.d/51-android.rules ]; then
    echo "✓ udev rules installed: /etc/udev/rules.d/51-android.rules"
else
    echo "✗ udev rules NOT installed"
fi
echo ""

# Check ADB
echo "=== ADB Status ==="
if command -v adb &> /dev/null; then
    adb version
    echo ""
    echo "Connected devices:"
    adb devices -l
else
    echo "✗ ADB not installed"
fi
echo ""

# Check project files
echo "=== Project Files ==="
files=("package.json" "tsconfig.json" "src/main/index.ts" "src/renderer/App.tsx" "src/python/agent/main.py")
for file in "${files[@]}"; do
    if [ -f "$file" ]; then
        echo "✓ $file"
    else
        echo "✗ $file (missing)"
    fi
done
echo ""

# Check node_modules
echo "=== Node.js Dependencies ==="
if [ -d "node_modules" ]; then
    echo "✓ node_modules directory exists"
    if [ -d "node_modules/electron" ]; then
        echo "✓ electron installed"
    else
        echo "✗ electron not installed"
    fi
else
    echo "✗ node_modules not found (run: npm install)"
fi
echo ""

# Check build output
echo "=== Build Output ==="
if [ -d "dist" ]; then
    echo "✓ dist directory exists"
    if [ -f "dist/main/index.js" ]; then
        echo "✓ Main process built"
    else
        echo "✗ Main process not built"
    fi
    if [ -d "dist/renderer" ]; then
        echo "✓ Renderer process built"
    else
        echo "✗ Renderer process not built"
    fi
else
    echo "✗ dist directory not found (run: npm run build)"
fi
echo ""

# Check ports
echo "=== Network Ports ==="
if command -v lsof &> /dev/null || command -v netstat &> /dev/null; then
    if lsof -i :3000 &> /dev/null || netstat -tuln 2>/dev/null | grep -q :3000; then
        echo "⚠ Port 3000 is in use (may conflict with dev server)"
    else
        echo "✓ Port 3000 is available"
    fi
    if lsof -i :5000 &> /dev/null || netstat -tuln 2>/dev/null | grep -q :5000; then
        echo "⚠ Port 5000 is in use (may conflict with Python backend)"
    else
        echo "✓ Port 5000 is available"
    fi
else
    echo "⚠ Cannot check ports (lsof/netstat not available)"
fi
echo ""

# Recommendations
echo "=== Recommendations ==="
if ! groups $USER | grep -q adbusers; then
    echo "⚠ Add user to adbusers group: sudo usermod -aG adbusers $USER"
fi
if [ ! -f /etc/udev/rules.d/51-android.rules ]; then
    echo "⚠ Install udev rules: sudo cp resources/udev/51-android.rules /etc/udev/rules.d/"
fi
if [ ! -d "node_modules" ]; then
    echo "⚠ Install dependencies: npm install"
fi
if [ ! -d "dist" ]; then
    echo "⚠ Build the project: npm run build"
fi

echo ""
echo "=========================================="
echo "Diagnostic Complete"
echo "=========================================="
echo ""
echo "To run the app:"
echo "  npm run dev    (development mode)"
echo "  npm start      (production mode)"
echo ""
