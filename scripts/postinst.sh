#!/bin/bash
set -e

# Android-CRD Post-Installation Script
# Sets up udev rules and user permissions for USB device access

echo "Setting up Android-CRD..."

# Create application directories
mkdir -p /var/lib/android-crd
mkdir -p /usr/share/android-crd

# Install udev rules for Android devices
echo "Installing udev rules for Android device access..."
if [ -f /usr/lib/android-crd/resources/udev/51-android.rules ]; then
    cp /usr/lib/android-crd/resources/udev/51-android.rules /etc/udev/rules.d/
    chmod 644 /etc/udev/rules.d/51-android.rules
fi

# Reload udev rules
if [ -x "$(command -v udevadm)" ]; then
    echo "Reloading udev rules..."
    udevadm control --reload-rules 2>/dev/null || true
    udevadm trigger 2>/dev/null || true
fi

# Update desktop database
echo "Updating desktop database..."
if [ -x "$(command -v update-desktop-database)" ]; then
    update-desktop-database /usr/share/applications 2>/dev/null || true
fi

# Update icon cache
echo "Updating icon cache..."
if [ -x "$(command -v gtk-update-icon-cache)" ]; then
    gtk-update-icon-cache -f /usr/share/icons/hicolor 2>/dev/null || true
fi

echo ""
echo "========================================="
echo "Android-CRD Installation Complete!"
echo "========================================="
echo ""
echo "IMPORTANT: To access Android devices via USB,"
echo "please add your user to the 'plugdev' group:"
echo ""
echo "    sudo usermod -aG plugdev \$USER"
echo ""
echo "Then log out and log back in for changes to take effect."
echo ""
echo "You can now launch Android-CRD from your application menu"
echo "or by running 'android-crd' from the terminal."
echo ""

#DEBHELPER#

exit 0
