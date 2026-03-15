-- SQL Knowledge Base for Android Development, Modding, and Rooting
-- Version 1.0
-- Schema and Base Content Generation

-- =================================================================
-- Schema Definition
-- =================================================================

CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    description TEXT
);

CREATE TABLE IF NOT EXISTS knowledge_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id INTEGER,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    tags TEXT,
    source_url TEXT,
    FOREIGN KEY(category_id) REFERENCES categories(id)
);

CREATE TABLE IF NOT EXISTS tools (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    documentation_url TEXT,
    category_id INTEGER,
    FOREIGN KEY(category_id) REFERENCES categories(id)
);

CREATE TABLE IF NOT EXISTS code_snippets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    knowledge_entry_id INTEGER,
    language TEXT NOT NULL,
    description TEXT,
    code TEXT NOT NULL,
    FOREIGN KEY(knowledge_entry_id) REFERENCES knowledge_entries(id)
);

CREATE TABLE IF NOT EXISTS urls (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT UNIQUE NOT NULL,
    description TEXT,
    category_id INTEGER,
    FOREIGN KEY(category_id) REFERENCES categories(id)
);

-- =================================================================
-- Indexes for Performance
-- =================================================================

CREATE INDEX IF NOT EXISTS idx_knowledge_tags ON knowledge_entries (tags);
CREATE INDEX IF NOT EXISTS idx_tools_name ON tools (name);
CREATE INDEX IF NOT EXISTS idx_urls_category ON urls (category_id);
CREATE INDEX IF NOT EXISTS idx_knowledge_category ON knowledge_entries (category_id);

-- =================================================================
-- Initial Data Population
-- =================================================================

-- 1. Categories
INSERT INTO categories (name, description) VALUES
('Android Build System', 'Information about Gradle, AGP, and the Android build process.'),
('Performance Tuning', 'Best practices for optimizing build speed and runtime performance.'),
('Android Development', 'General Android app development concepts, APIs, and libraries.'),
('Rooting', 'Techniques, tools, and guides for gaining root access on Android devices.'),
('Custom ROMs', 'Information on building, flashing, and using custom Android operating systems.'),
('Android Tools', 'Command-line and GUI tools for development, debugging, and modding.'),
('Reverse Engineering', 'Information on decompiling and analyzing Android applications.');

-- 2. Tools (from initial knowledge base and general knowledge)
INSERT INTO tools (name, description, documentation_url, category_id) VALUES
('Gradle', 'A powerful build automation tool used for Android projects.', 'https://gradle.org/docs/', (SELECT id FROM categories WHERE name = 'Android Build System')),
('Android Gradle Plugin (AGP)', 'The official Gradle plugin for building Android apps.', 'https://developer.android.com/studio/build', (SELECT id FROM categories WHERE name = 'Android Build System')),
('ADB (Android Debug Bridge)', 'A versatile command-line tool that lets you communicate with a device.', 'https://developer.android.com/tools/adb', (SELECT id FROM categories WHERE name = 'Android Tools')),
('Fastboot', 'A command-line tool for flashing firmware and images to a device in the bootloader.', 'https://developer.android.com/tools/fastboot', (SELECT id FROM categories WHERE name = 'Android Tools')),
('Magisk', 'A popular suite for rooting Android devices systemlessly.', 'https://topjohnwu.github.io/Magisk/', (SELECT id FROM categories WHERE name = 'Rooting')),
('XDA Developers', 'The largest online community for Android modding, rooting, and custom ROMs.', 'https://www.xda-developers.com/', (SELECT id FROM categories WHERE name = 'Custom ROMs')),
('LineageOS', 'A free and open-source operating system for various devices, based on Android.', 'https://lineageos.org/', (SELECT id FROM categories WHERE name = 'Custom ROMs')),
('AOSP (Android Open Source Project)', 'The open-source software stack for Android.', 'https://source.android.com/', (SELECT id FROM categories WHERE name = 'Custom ROMs'));

-- 3. Knowledge Entries & Code Snippets (from agent_knowledge_base.md)

-- Entry for Revised Gradle Properties
INSERT INTO knowledge_entries (category_id, title, content, tags, source_url) VALUES (
    (SELECT id FROM categories WHERE name = 'Performance Tuning'),
    'Revised Gradle Properties for Ultra Performance (2026 Edition)',
    'A curated set of gradle.properties designed for maximum build performance on modern hardware, targeting Gradle 8.10 and AGP 9.1.0. Key features include aggressive caching, parallel execution, instant file system watching, and optimized JVM arguments for the Gradle daemon.',
    'gradle, performance, caching, jvm, AGP',
    'Internal reference: android_apk_production_agent_revised_properties.py'
);
-- Snippet for the properties
INSERT INTO code_snippets (knowledge_entry_id, language, description, code) VALUES (
    (SELECT last_insert_rowid()),
    'properties',
    'gradle.properties for ultra-performance builds (AGP 9.1.0+)',
'# Core caching & configuration
org.gradle.caching=true
org.gradle.build-cache.local.directory=.gradle/build-cache
org.gradle.configuration-cache=true
org.gradle.configuration-cache.parallel=true
org.gradle.configuration-cache.problems=warn
org.gradle.configureondemand=true

# Parallel execution
org.gradle.parallel=true
org.gradle.parallel.threads=8

# File system watching
org.gradle.vfs.watch=true

# JVM tuning for Gradle daemon + Kotlin compiler
org.gradle.jvmargs=-Xmx8192m -Xms2g -XX:+UseZGC -XX:MaxMetaspaceSize=1g -XX:+HeapDumpOnOutOfMemoryError -Dfile.encoding=UTF-8 -XX:+UnlockExperimentalVMOptions

# Kotlin compilation optimizations
kotlin.incremental=true
kotlin.compiler.execution.strategy=daemon
kotlin.daemon.jvm.options=-Xmx4g -XX:+UseParallelGC -XX:MaxMetaspaceSize=512m
kotlin.compiler.options.freeCompilerArgs=-Xallow-unresolved-constants,-Xskip-prerelease-check

# Android-specific performance flags (AGP 9.1.0+)
android.useAndroidX=true
android.enableJetifier=false
android.nonTransitiveRClass=true
android.enableR8.fullMode=true
android.enableResourceShrinker=true
android.experimental.enableScreenshotTest=true
'
);

-- Entry for Version Catalog
INSERT INTO knowledge_entries (category_id, title, content, tags) VALUES (
    (SELECT id FROM categories WHERE name = 'Android Build System'),
    'Gradle Version Catalog for Modern Android Projects',
    'Using a TOML-based version catalog (libs.versions.toml) is the modern, recommended way to manage dependencies in a single, type-safe source of truth. It decouples dependency coordinates from build scripts.',
    'gradle, dependencies, version catalog, toml'
);
-- Snippet for the catalog
INSERT INTO code_snippets (knowledge_entry_id, language, description, code) VALUES (
    (SELECT last_insert_rowid()),
    'toml',
    'Example libs.versions.toml for a Jetpack Compose project',
'[versions]
agp = "9.1.0"
kotlin = "2.1.0"
compose-bom = "2026.02.01"
core-ktx = "1.15.0"

[libraries]
androidx-core-ktx = { group = "androidx.core", name = "core-ktx", version.ref = "core-ktx" }
compose-bom = { group = "androidx.compose", name = "compose-bom", version.ref = "compose-bom" }
compose-ui = { group = "androidx.compose.ui", name = "ui" }
# ... etc

[plugins]
android-application = { id = "com.android.application", version.ref = "agp" }
kotlin-android = { id = "org.jetbrains.kotlin.android", version.ref = "kotlin" }
'
);

-- Entry for Non-Transitive R Classes
INSERT INTO knowledge_entries (category_id, title, content, tags) VALUES (
    (SELECT id FROM categories WHERE name = 'Performance Tuning'),
    'Non-Transitive R Classes for Faster Builds',
    'The `android.nonTransitiveRClass=true` flag in gradle.properties prevents resource classes (R.java) from including resources from their transitive dependencies. This significantly speeds up builds, especially in multi-module projects, as it avoids recompiling modules just because a resource in a dependency changed.',
    'gradle, performance, r class, resources, AGP'
);

-- Entry for Magisk Rooting
INSERT INTO knowledge_entries (category_id, title, content, tags, source_url) VALUES (
    (SELECT id FROM categories WHERE name = 'Rooting'),
    'Rooting with Magisk',
    'Magisk is the de-facto standard for rooting Android devices. It works "systemlessly," meaning it modifies the boot partition without altering the /system partition. This allows it to pass Google''s SafetyNet checks, enabling apps like Google Pay to work on rooted devices. The process typically involves patching the device''s boot.img file with the Magisk app and then flashing the patched image via Fastboot.',
    'root, magisk, boot.img, systemless, safetynet',
    'https://topjohnwu.github.io/Magisk/install.html'
);

-- Entry for Building AOSP
INSERT INTO knowledge_entries (category_id, title, content, tags, source_url) VALUES (
    (SELECT id FROM categories WHERE name = 'Custom ROMs'),
    'Building AOSP (Android Open Source Project)',
    'Building AOSP from source allows for complete control over the Android OS. The process requires a powerful Linux machine with significant RAM and storage. Key steps include initializing a repo client, downloading the source code for a specific device and Android version, setting up the build environment, and running `make` commands to produce flashable images (e.g., system.img, boot.img).',
    'aosp, build, custom rom, make, repo',
    'https://source.android.com/setup/build/building'
);

-- 4. URLs
INSERT INTO urls (url, description, category_id) VALUES
('https://developer.android.com/reference', 'Official Android API Reference', (SELECT id FROM categories WHERE name = 'Android Development')),
('https://www.xda-developers.com/c/android-development/', 'XDA Android Development Forum', (SELECT id FROM categories WHERE name = 'Android Development')),
('https://github.com/topjohnwu/Magisk', 'Magisk GitHub Repository', (SELECT id FROM categories WHERE name = 'Rooting')),
('https://wiki.lineageos.org/developer_guides/', 'LineageOS Developer Guides', (SELECT id FROM categories WHERE name = 'Custom ROMs')),
('https://source.android.com/docs', 'AOSP Documentation', (SELECT id FROM categories WHERE name = 'Custom ROMs'));

COMMIT;
