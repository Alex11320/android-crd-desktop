#!/bin/bash
set -e

# Android-CRD Post-Removal Script

echo "Cleaning up Android-CRD..."

# Remove udev rules
if [ "$1" = "remove" ] || [ "$1" = "purge" ]; then
    if [ -f /etc/udev/rules.d/51-android.rules ]; then
        echo "Removing udev rules..."
        rm -f /etc/udev/rules.d/51-android.rules
        
        # Reload udev rules
        if [ -x "$(command -v udevadm)" ]; then
            udevadm control --reload-rules 2>/dev/null || true
        fi
    fi
fi

# Update desktop database
if [ -x "$(command -v update-desktop-database)" ]; then
    update-desktop-database /usr/share/applications 2>/dev/null || true
fi

#DEBHELPER#

exit 0
