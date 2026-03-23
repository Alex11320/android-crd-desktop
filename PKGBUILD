# Maintainer: Android-CRD Team <team@androidcrd.dev>
pkgname=android-crd
pkgver=2.0.0
pkgrel=1
pkgdesc="Android Custom ROM Developer - Desktop Edition for Linux"
arch=('x86_64' 'aarch64')
url="https://github.com/android-crd/android-crd-desktop"
license=('Apache')
depends=(
    'python>=3.11'
    'python-pip'
    'android-tools'
    'libusb'
    'gtk3'
    'libnotify'
    'nss'
    'libxss'
    'xdg-utils'
    'at-spi2-core'
    'util-linux-libs'
    'libsecret'
    'alsa-lib'
)
makedepends=(
    'nodejs>=20'
    'npm'
    'python-setuptools'
)
optdepends=(
    'libappindicator-gtk3: for system tray support'
)
source=()
sha256sums=()

build() {
    cd "$srcdir"

    # Install Node.js dependencies
    npm install

    # Install Python dependencies
    pip install --no-deps --target="$srcdir/python-deps" -r src/python/requirements.txt

    # Build the application
    npm run build
}

package() {
    cd "$srcdir"

    # Install application files
    install -d "$pkgdir/usr/lib/$pkgname"
    cp -r dist/* "$pkgdir/usr/lib/$pkgname/"
    cp -r resources "$pkgdir/usr/lib/$pkgname/"
    cp -r src/python "$pkgdir/usr/lib/$pkgname/"

    # Install Python dependencies
    install -d "$pkgdir/usr/lib/$pkgname/python-deps"
    cp -r "$srcdir/python-deps"/* "$pkgdir/usr/lib/$pkgname/python-deps/"

    # Install udev rules
    install -Dm644 resources/udev/51-android.rules "$pkgdir/etc/udev/rules.d/51-android.rules"

    # Install desktop file
    install -Dm644 debian/android-crd.desktop "$pkgdir/usr/share/applications/$pkgname.desktop"

    # Create launcher script
    install -d "$pkgdir/usr/bin"
    cat > "$pkgdir/usr/bin/$pkgname" << 'EOF'
#!/bin/bash
PYTHONPATH="/usr/lib/android-crd/python-deps:$PYTHONPATH" \
/usr/lib/android-crd/dist/main/index.js "$@"
EOF
    chmod +x "$pkgdir/usr/bin/$pkgname"

    # Install icons (placeholder)
    for size in 16 32 48 64 128 256 512; do
        install -d "$pkgdir/usr/share/icons/hicolor/${size}x${size}/apps"
    done
}

post_install() {
    echo "==> Android-CRD has been installed!"
    echo "==> IMPORTANT: To access Android devices via USB, add your user to the 'adbusers' group:"
    echo "    sudo usermod -aG adbusers \$USER"
    echo "==> Then log out and log back in for changes to take effect."
    echo "==> Reloading udev rules..."
    udevadm control --reload-rules 2>/dev/null || true
    udevadm trigger 2>/dev/null || true
}

post_upgrade() {
    post_install
}

post_remove() {
    echo "==> Cleaning up udev rules..."
    udevadm control --reload-rules 2>/dev/null || true
}

}