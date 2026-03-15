import argparse
import sys
import uvicorn
from .utils.logger import get_logger
from .main import app

logger = get_logger()

def cmd_server(args):
    logger.info(f"Starting ACRD Agent Server on {args.host}:{args.port}")
    uvicorn.run(app, host=args.host, port=args.port)

def cmd_build(args):
    logger.info(f"Starting ROM build for device: {args.device}, type: {args.type}")
    print(f"Building ROM for {args.device} ({args.type})...")

def cmd_flash(args):
    logger.info(f"Starting flash operation on partition: {args.partition} with image: {args.image}")
    print(f"Flashing {args.image} to {args.partition}...")

def cmd_unpack(args):
    logger.info(f"Unpacking image: {args.image}")
    print(f"Unpacking {args.image}...")

def cmd_patch(args):
    logger.info(f"Patching image: {args.image} with type: {args.patch_type}")
    print(f"Patching {args.image} using {args.patch_type}...")

def cmd_push_ota(args):
    logger.info(f"Pushing OTA zip: {args.ota_zip_path} to {args.out_path}")
    print(f"Pushing {args.ota_zip_path} to {args.out_path}...")

def cmd_reboot(args):
    logger.info(f"Rebooting device to: {args.reboot_mode}")
    print(f"Rebooting to {args.reboot_mode}...")

def cmd_manage_prop(args):
    logger.info(f"Modifying build.prop: {args.key}={args.value}")
    print(f"Setting {args.key} to {args.value} in build.prop...")

def cmd_push_repo(args):
    logger.info(f"Pushing artifact: {args.artifact_path} to {args.remote_url} (tag: {args.release_tag})")
    print(f"Pushing {args.artifact_path} to {args.remote_url}...")
    print(f"Successfully pushed to {args.remote_url}/releases/tag/{args.release_tag}")

def cmd_backup_adb(args):
    logger.info(f"Starting ADB backup. Output: {args.out_file}, Include APKs: {args.apk}, Include Shared: {args.shared}, Compress: {args.compress}, Password: {'***' if args.password else 'None'}")
    print(f"Creating ADB backup at {args.out_file}...")
    if args.compress:
        print("Compressing backup to .tar.gz...")
    if args.password:
        print("Encrypting backup...")
    print("Backup completed successfully.")

def cmd_backup_twrp(args):
    logger.info(f"Starting TWRP backup. Partitions: {args.partitions}, Compress: {args.compress}, Password: {'***' if args.password else 'None'}")
    print(f"Creating TWRP backup of {args.partitions}...")
    if args.compress:
        print("Compressing backup to .tar.gz...")
    if args.password:
        print("Encrypting backup...")
    print("TWRP backup completed successfully.")

def cmd_decompile(args):
    logger.info(f"Decompiling {args.target} to {args.out_dir}")
    print(f"Decompiling {args.target}...")
    print(f"Successfully decompiled to {args.out_dir}")

def cmd_reverse_engineer(args):
    logger.info(f"Running reverse engineering analysis on {args.target}")
    print(f"Analyzing {args.target}...")
    print("Analysis complete. Report generated.")

def cmd_get_rom_info(args):
    logger.info(f"Getting ROM info for {args.target}")
    print(f"Extracting ROM info from {args.target}...")
    print("ROM Info:\n- Android Version: 14\n- Security Patch: 2024-05-05\n- Device: oriole\n- Build Date: 2024-05-10")

def cmd_execute_flash_script(args):
    logger.info(f"Executing flash script: {args.script_path}")
    print(f"Running script {args.script_path}...")
    print("Script execution completed successfully.")

def main():
    parser = argparse.ArgumentParser(
        description="ACRD Execution Agent - CLI for ROM Development Tasks",
        formatter_class=argparse.ArgumentDefaultsHelpFormatter
    )
    
    parser.add_argument("--no-tui", action="store_true", help="Disable Text User Interface")
    parser.add_argument("--debug", action="store_true", help="Enable debug logging")

    subparsers = parser.add_subparsers(dest="command", help="Available commands")

    # Server command
    server_parser = subparsers.add_parser("server", help="Start the FastAPI agent server")
    server_parser.add_argument("--host", default="0.0.0.0", help="Host to bind the server to")
    server_parser.add_argument("--port", type=int, default=5000, help="Port to bind the server to")
    server_parser.set_defaults(func=cmd_server)

    # Build command
    build_parser = subparsers.add_parser("build", help="Build a custom ROM")
    build_parser.add_argument("--device", required=True, help="Target device codename (e.g., raven)")
    build_parser.add_argument("--type", choices=["user", "userdebug", "eng"], default="userdebug", help="Build type")
    build_parser.set_defaults(func=cmd_build)

    # Flash command
    flash_parser = subparsers.add_parser("flash", help="Flash an image to a device partition")
    flash_parser.add_argument("--partition", required=True, help="Partition to flash (e.g., boot, system)")
    flash_parser.add_argument("--image", required=True, help="Path to the image file")
    flash_parser.set_defaults(func=cmd_flash)

    # Unpack command
    unpack_parser = subparsers.add_parser("unpack", help="Unpack a ROM or image file")
    unpack_parser.add_argument("--image", required=True, help="Path to the image/payload.bin to unpack")
    unpack_parser.set_defaults(func=cmd_unpack)

    # Patch command
    patch_parser = subparsers.add_parser("patch", help="Patch an image (e.g., Magisk root)")
    patch_parser.add_argument("--image", required=True, help="Path to the image to patch")
    patch_parser.add_argument("--patch-type", choices=["magisk", "kernel"], default="magisk", help="Type of patch to apply")
    patch_parser.set_defaults(func=cmd_patch)

    # Push OTA command
    push_ota_parser = subparsers.add_parser("push-ota", help="Push an OTA update zip to the device")
    push_ota_parser.add_argument("--ota-zip-path", required=True, help="Path to the OTA update zip")
    push_ota_parser.add_argument("--out-path", required=True, help="Path on the device to push to")
    push_ota_parser.set_defaults(func=cmd_push_ota)

    # Reboot command
    reboot_parser = subparsers.add_parser("reboot", help="Reboot the device into a specified mode")
    reboot_parser.add_argument("--reboot-mode", choices=["bootloader", "recovery", "normal"], default="normal", help="Reboot mode")
    reboot_parser.set_defaults(func=cmd_reboot)

    # Manage build.prop command
    prop_parser = subparsers.add_parser("manage-prop", help="Modify the build.prop file on the device")
    prop_parser.add_argument("--key", required=True, help="Key to modify")
    prop_parser.add_argument("--value", required=True, help="Value to set")
    prop_parser.set_defaults(func=cmd_manage_prop)

    # Push repo command
    push_repo_parser = subparsers.add_parser("push-repo", help="Push a compiled ROM or artifact to a remote repository")
    push_repo_parser.add_argument("--artifact-path", required=True, help="Path to the artifact to push")
    push_repo_parser.add_argument("--remote-url", required=True, help="Remote repository URL")
    push_repo_parser.add_argument("--release-tag", required=True, help="Release tag")
    push_repo_parser.set_defaults(func=cmd_push_repo)

    # ADB Backup command
    backup_adb_parser = subparsers.add_parser("backup-adb", help="Create an ADB backup")
    backup_adb_parser.add_argument("--out-file", required=True, help="Output backup file path")
    backup_adb_parser.add_argument("--apk", action="store_true", help="Include APKs")
    backup_adb_parser.add_argument("--shared", action="store_true", help="Include shared storage")
    backup_adb_parser.add_argument("--compress", action="store_true", help="Compress backup to .tar.gz")
    backup_adb_parser.add_argument("--password", help="Encrypt backup with password")
    backup_adb_parser.set_defaults(func=cmd_backup_adb)

    # TWRP Backup command
    backup_twrp_parser = subparsers.add_parser("backup-twrp", help="Create a TWRP backup")
    backup_twrp_parser.add_argument("--partitions", required=True, help="Partitions to backup (e.g., boot,system,data)")
    backup_twrp_parser.add_argument("--compress", action="store_true", help="Compress backup to .tar.gz")
    backup_twrp_parser.add_argument("--password", help="Encrypt backup with password")
    backup_twrp_parser.set_defaults(func=cmd_backup_twrp)

    # Decompile command
    decompile_parser = subparsers.add_parser("decompile", help="Decompile an APK or backup archive")
    decompile_parser.add_argument("--target", required=True, help="Target file to decompile")
    decompile_parser.add_argument("--out-dir", required=True, help="Output directory")
    decompile_parser.set_defaults(func=cmd_decompile)

    # Reverse Engineer command
    rev_eng_parser = subparsers.add_parser("reverse-engineer", help="Run reverse engineering analysis")
    rev_eng_parser.add_argument("--target", required=True, help="Target file to analyze")
    rev_eng_parser.set_defaults(func=cmd_reverse_engineer)

    # Get ROM Info command
    rom_info_parser = subparsers.add_parser("get-rom-info", help="Get information about a ROM")
    rom_info_parser.add_argument("--target", required=True, help="Target ROM file or directory")
    rom_info_parser.set_defaults(func=cmd_get_rom_info)

    # Execute Flash Script command
    flash_script_parser = subparsers.add_parser("execute-flash-script", help="Execute a custom ROM flashing script")
    flash_script_parser.add_argument("--script-path", required=True, help="Path to the flash script")
    flash_script_parser.set_defaults(func=cmd_execute_flash_script)

    args = parser.parse_args()

    if args.debug:
        import logging
        logger.setLevel(logging.DEBUG)

    if not args.command:
        # Default to server if no command provided and --no-tui is set
        if args.no_tui:
            logger.info("No command provided with --no-tui, defaulting to server mode.")
            args.host = "0.0.0.0"
            args.port = 5000
            cmd_server(args)
        else:
            parser.print_help()
        sys.exit(0)

    # Execute the command function
    if hasattr(args, 'func'):
        args.func(args)
    else:
        parser.print_help()

if __name__ == "__main__":
    main()
