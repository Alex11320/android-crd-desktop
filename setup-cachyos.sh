#!/bin/bash
set -e

echo "=========================================="
echo "Android-CRD Setup for CachyOS"
echo "=========================================="
echo ""

# Prevent running as root
if [ "$EUID" -eq 0 ]; then
    echo "Error: Please do NOT run this script as root or with sudo."
    echo "The script will ask for sudo password when needed for system tasks."
    exit 1
fi

# Check if running on Arch-based system
if ! command -v pacman &> /dev/null; then
    echo "Warning: This script is designed for CachyOS/Arch-based systems."
    echo "You may need to adapt it for your distribution."
    echo ""
fi

# Install system dependencies
echo "Step 1: Installing system dependencies..."
sudo pacman -S --needed --noconfirm \
    nodejs npm \
    python python-pip \
    android-tools \
    libusb gtk3 libnotify nss libxss \
    xdg-utils at-spi2-core util-linux-libs libsecret alsa-lib \
    libappindicator-gtk3 || {
    echo "Some packages failed to install. Continuing anyway..."
}

# Install Node.js dependencies
echo ""
echo "Step 2: Installing Node.js dependencies..."
npm install

# Install Python dependencies
echo ""
echo "Step 3: Installing Python dependencies into virtual environment..."
rm -rf src/python/venv
python3 -m venv src/python/venv
source src/python/venv/bin/activate
# Ensure pip is up to date in venv
pip install --upgrade pip
# Install requirements (latest versions to avoid compilation issues)
pip install -r src/python/requirements.txt
deactivate

# Build the application
echo ""
echo "Step 4: Building the application..."
npm run build

# Install udev rules
echo ""
echo "Step 5: Installing udev rules for Android device access..."
sudo cp resources/udev/51-android.rules /etc/udev/rules.d/
sudo chmod 644 /etc/udev/rules.d/51-android.rules
sudo udevadm control --reload-rules 2>/dev/null || true
sudo udevadm trigger 2>/dev/null || true

# Add user to adbusers group
echo ""
echo "Step 6: Adding $USER to adbusers group..."
if ! groups $USER | grep -q adbusers; then
    sudo groupadd -f adbusers
    sudo usermod -aG adbusers $USER
    echo "User added to adbusers group. You MUST log out and log back in!"
else
    echo "User already in adbusers group."
fi

echo ""
echo "=========================================="
echo "Setup Complete!"
echo "=========================================="
echo ""
echo "To run in development mode:"
echo "    npm run dev"
echo ""
echo "To run in production mode:"
echo "    npm start"
echo ""
echo "To build an AppImage:"
echo "    npm run dist:appimage"
echo ""
echo "IMPORTANT: If you were just added to the adbusers group,"
echo "you MUST log out and log back in for device access to work."
echo ""
