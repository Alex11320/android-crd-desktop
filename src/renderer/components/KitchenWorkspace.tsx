import { motion } from 'motion/react';
import { Wrench, Package, Cpu, Layers, Save, Play, Database, Archive, FileCode2, SearchCode, Zap, Info, TerminalSquare, FileTerminal } from 'lucide-react';

export default function KitchenWorkspace() {
  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12 lg:col-span-8 space-y-6">
        <section className="bg-zinc-900/50 border border-white/5 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
              <Wrench className="w-4 h-4" />
              ROM Kitchen Workspace
            </h2>
            <div className="flex gap-2">
              <button className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium transition-colors border border-white/5 flex items-center gap-2">
                <Save className="w-3 h-3" />
                Save Project
              </button>
              <button className="px-3 py-1.5 rounded-lg bg-emerald-500 text-black hover:bg-emerald-400 text-xs font-bold transition-colors flex items-center gap-2">
                <Play className="w-3 h-3" />
                Build ROM
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-black/40 border border-white/5 rounded-xl p-4 hover:border-emerald-500/30 transition-colors cursor-pointer group">
              <Package className="w-8 h-8 text-zinc-500 group-hover:text-emerald-400 mb-3 transition-colors" />
              <h3 className="text-sm font-bold text-zinc-200">Unpack Firmware</h3>
              <p className="text-xs text-zinc-500 mt-1">Extract images from payload.bin or zip.</p>
            </div>
            <div className="bg-black/40 border border-white/5 rounded-xl p-4 hover:border-emerald-500/30 transition-colors cursor-pointer group">
              <Cpu className="w-8 h-8 text-zinc-500 group-hover:text-emerald-400 mb-3 transition-colors" />
              <h3 className="text-sm font-bold text-zinc-200">Kernel Patcher</h3>
              <p className="text-xs text-zinc-500 mt-1">Modify cmdline, ramdisk, or dtb.</p>
            </div>
            <div className="bg-black/40 border border-white/5 rounded-xl p-4 hover:border-emerald-500/30 transition-colors cursor-pointer group">
              <Layers className="w-8 h-8 text-zinc-500 group-hover:text-emerald-400 mb-3 transition-colors" />
              <h3 className="text-sm font-bold text-zinc-200">Super Image Tool</h3>
              <p className="text-xs text-zinc-500 mt-1">Manage dynamic partitions and lpmake.</p>
            </div>
            <div className="bg-black/40 border border-white/5 rounded-xl p-4 hover:border-emerald-500/30 transition-colors cursor-pointer group">
              <Wrench className="w-8 h-8 text-zinc-500 group-hover:text-emerald-400 mb-3 transition-colors" />
              <h3 className="text-sm font-bold text-zinc-200">De-bloater</h3>
              <p className="text-xs text-zinc-500 mt-1">Remove system apps and services.</p>
            </div>
          </div>
        </section>

        <section className="bg-zinc-900/50 border border-white/5 rounded-2xl p-6">
          <h2 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-widest mb-6 flex items-center gap-2">
            <Cpu className="w-4 h-4" />
            Device Management
          </h2>
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-black/40 border border-white/5 rounded-xl p-4 hover:border-emerald-500/30 transition-colors cursor-pointer group text-center">
              <Package className="w-6 h-6 text-zinc-500 group-hover:text-emerald-400 mx-auto mb-2 transition-colors" />
              <h3 className="text-[10px] font-bold text-zinc-200 uppercase tracking-wider">Push OTA</h3>
            </div>
            <div className="bg-black/40 border border-white/5 rounded-xl p-4 hover:border-emerald-500/30 transition-colors cursor-pointer group text-center">
              <Zap className="w-6 h-6 text-zinc-500 group-hover:text-emerald-400 mx-auto mb-2 transition-colors" />
              <h3 className="text-[10px] font-bold text-zinc-200 uppercase tracking-wider">Flash ROM</h3>
            </div>
            <div className="bg-black/40 border border-white/5 rounded-xl p-4 hover:border-emerald-500/30 transition-colors cursor-pointer group text-center">
              <FileTerminal className="w-6 h-6 text-zinc-500 group-hover:text-emerald-400 mx-auto mb-2 transition-colors" />
              <h3 className="text-[10px] font-bold text-zinc-200 uppercase tracking-wider">Run Script</h3>
            </div>
            <div className="bg-black/40 border border-white/5 rounded-xl p-4 hover:border-emerald-500/30 transition-colors cursor-pointer group text-center">
              <Play className="w-6 h-6 text-zinc-500 group-hover:text-emerald-400 mx-auto mb-2 transition-colors" />
              <h3 className="text-[10px] font-bold text-zinc-200 uppercase tracking-wider">Reboot</h3>
            </div>
          </div>
        </section>

        <section className="bg-zinc-900/50 border border-white/5 rounded-2xl p-6">
          <h2 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-widest mb-6 flex items-center gap-2">
            <Database className="w-4 h-4" />
            Device Backup & Reverse Engineering
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-black/40 border border-white/5 rounded-xl p-4 hover:border-emerald-500/30 transition-colors group">
              <Archive className="w-8 h-8 text-zinc-500 group-hover:text-emerald-400 mb-3 transition-colors" />
              <h3 className="text-sm font-bold text-zinc-200">ADB Backup</h3>
              <p className="text-xs text-zinc-500 mt-1">Create full or partial backups via ADB (manage_userdata).</p>
              <div className="mt-3 flex items-center gap-3">
                <label className="flex items-center gap-1.5 text-[10px] text-zinc-400 cursor-pointer">
                  <input type="checkbox" className="rounded bg-zinc-800 border-white/10 text-emerald-500 focus:ring-emerald-500/20" /> Compress (.tar.gz)
                </label>
                <input type="password" placeholder="Encryption Password" className="bg-zinc-900 border border-white/10 rounded px-2 py-1 text-[10px] text-white w-32 focus:outline-none focus:border-emerald-500/50" />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button className="px-2 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded text-[10px] font-mono text-zinc-300 flex items-center gap-1 transition-colors border border-white/5">
                  <Archive className="w-3 h-3" /> Backup
                </button>
                <button className="px-2 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded text-[10px] font-mono text-zinc-300 flex items-center gap-1 transition-colors border border-white/5">
                  <FileCode2 className="w-3 h-3" /> Decompile
                </button>
                <button className="px-2 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded text-[10px] font-mono text-zinc-300 flex items-center gap-1 transition-colors border border-white/5">
                  <SearchCode className="w-3 h-3" /> Rev. Engineer
                </button>
              </div>
            </div>
            <div className="bg-black/40 border border-white/5 rounded-xl p-4 hover:border-emerald-500/30 transition-colors group">
              <Database className="w-8 h-8 text-zinc-500 group-hover:text-emerald-400 mb-3 transition-colors" />
              <h3 className="text-sm font-bold text-zinc-200">TWRP Backup</h3>
              <p className="text-xs text-zinc-500 mt-1">NANDroid backup extraction and management.</p>
              <div className="mt-3 flex items-center gap-3">
                <label className="flex items-center gap-1.5 text-[10px] text-zinc-400 cursor-pointer">
                  <input type="checkbox" className="rounded bg-zinc-800 border-white/10 text-emerald-500 focus:ring-emerald-500/20" /> Compress (.tar.gz)
                </label>
                <input type="password" placeholder="Encryption Password" className="bg-zinc-900 border border-white/10 rounded px-2 py-1 text-[10px] text-white w-32 focus:outline-none focus:border-emerald-500/50" />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button className="px-2 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded text-[10px] font-mono text-zinc-300 flex items-center gap-1 transition-colors border border-white/5">
                  <Database className="w-3 h-3" /> Backup
                </button>
                <button className="px-2 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded text-[10px] font-mono text-zinc-300 flex items-center gap-1 transition-colors border border-white/5">
                  <FileCode2 className="w-3 h-3" /> Decompile
                </button>
                <button className="px-2 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded text-[10px] font-mono text-zinc-300 flex items-center gap-1 transition-colors border border-white/5">
                  <SearchCode className="w-3 h-3" /> Rev. Engineer
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-zinc-900/50 border border-white/5 rounded-2xl p-6">
          <h2 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-widest mb-6 flex items-center gap-2">
            <Layers className="w-4 h-4" />
            Release Management
          </h2>
          <div className="grid grid-cols-1 gap-4">
            <div className="bg-black/40 border border-white/5 rounded-xl p-4 hover:border-emerald-500/30 transition-colors cursor-pointer group flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center group-hover:bg-emerald-500/20 transition-colors">
                <Package className="w-5 h-5 text-zinc-500 group-hover:text-emerald-400" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-zinc-200">Push to GitHub</h3>
                <p className="text-xs text-zinc-500 mt-0.5">Upload ROM artifact to GitHub Releases.</p>
              </div>
              <div className="px-2 py-1 rounded bg-zinc-800 text-[10px] font-mono text-zinc-500 group-hover:text-emerald-400 transition-colors">
                READY
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className="col-span-12 lg:col-span-4 space-y-6">
        <section className="bg-zinc-900/50 border border-white/5 rounded-2xl p-6">
          <h2 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-widest mb-4 flex items-center gap-2">
            <Info className="w-4 h-4" />
            ROM Info
          </h2>
          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-black/40 border border-white/5">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs text-zinc-500">Android Version</span>
                <span className="text-xs font-mono text-zinc-200">14</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs text-zinc-500">Security Patch</span>
                <span className="text-xs font-mono text-zinc-200">2024-05-05</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs text-zinc-500">Device</span>
                <span className="text-xs font-mono text-zinc-200">oriole</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-zinc-500">Build Date</span>
                <span className="text-xs font-mono text-zinc-200">2024-05-10</span>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-zinc-900/50 border border-white/5 rounded-2xl p-6">
          <h2 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-widest mb-4">Build Queue</h2>
          <div className="space-y-3">
            <div className="p-3 rounded-lg bg-black/40 border border-white/5 flex items-center justify-between">
              <span className="text-xs font-mono text-zinc-400">No active builds</span>
            </div>
          </div>
        </section>

        <section className="bg-zinc-900/50 border border-white/5 rounded-2xl p-6">
          <h2 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-widest mb-4 flex items-center gap-2">
            <TerminalSquare className="w-4 h-4" />
            System Logs
          </h2>
          <div className="space-y-3">
            <div className="p-3 rounded-lg bg-black/40 border border-white/5 h-48 overflow-y-auto custom-scrollbar">
              <div className="text-[10px] font-mono text-zinc-500 mb-1">[10:42:01] System initialized</div>
              <div className="text-[10px] font-mono text-zinc-500 mb-1">[10:42:05] Device connected: oriole</div>
              <div className="text-[10px] font-mono text-emerald-500/70 mb-1">[10:42:06] Root access verified</div>
              <div className="text-[10px] font-mono text-zinc-500 mb-1">[10:45:12] Starting ADB backup...</div>
              <div className="text-[10px] font-mono text-zinc-500 mb-1">[10:45:12] Compressing with tar.gz</div>
              <div className="text-[10px] font-mono text-emerald-500/70 mb-1">[10:48:30] Backup completed successfully</div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
