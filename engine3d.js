/* ==========================================================================
   OmniMentor 3D Interactive Simulation Engine & Custom 3D Avatar Renderer
   Zero external dependencies — runs 100% Off-Grid at 60 FPS
   ========================================================================== */

(function (global) {
  "use strict";

  /* -------------------- Web Audio Spatial Sonifier -------------------- */
  class SpatialSonifier {
    constructor() {
      this.ctx = null;
      this.enabled = false;
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    }

    playNodeTone(normX, normY, normZ, kind) {
      if (!this.enabled) return;
      this.ensureContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;

      // Map Y (-1..1) to musical pentatonic/harmonic frequencies (220Hz - 784Hz)
      const scale = [220, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];
      const idx = Math.max(0, Math.min(scale.length - 1, Math.floor((1 - normY) * 0.5 * scale.length)));
      osc.type = kind === "shield" ? "triangle" : kind === "agent" ? "sine" : "sine";
      osc.frequency.setValueAtTime(scale[idx], now);

      const depthVol = Math.max(0.04, Math.min(0.22, 0.14 - normZ * 0.05));
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(depthVol, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.28);

      if (panner) {
        panner.pan.setValueAtTime(Math.max(-1, Math.min(1, normX)), now);
        osc.connect(gain);
        gain.connect(panner);
        panner.connect(this.ctx.destination);
      } else {
        osc.connect(gain);
        gain.connect(this.ctx.destination);
      }

      osc.start(now);
      osc.stop(now + 0.3);
    }

    playBreathTone(freq, durationSec) {
      this.ensureContext();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.08, now + 0.25);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.05);
    }
  }

  /* -------------------- 3D Math Helpers -------------------- */
  function rotate3D(pt, yaw, pitch) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const x1 = pt.x * cy - pt.z * sy;
    const z1 = pt.x * sy + pt.z * cy;
    const y2 = pt.y * cp - z1 * sp;
    const z2 = pt.y * sp + z1 * cp;
    return { x: x1, y: y2, z: z2 };
  }

  /* -------------------- Interactive 3D Scene Engine -------------------- */
  class Sim3DEngine {
    constructor(canvas, sonifier, onSelectNode) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.sonifier = sonifier;
      this.onSelectNode = onSelectNode || function () {};

      this.sceneType = "robotics";
      this.customTopic = "";
      this.customLabels = [];

      // Camera & manipulation parameters
      this.yaw = 0.55;
      this.pitch = 0.36;
      this.zoom = 1.05;
      this.panX = 0;
      this.panY = 0;
      this.explode = 0;
      this.autoRotate = true;

      // Interactive simulation knobs (0..100)
      this.paramA = 62; // e.g., Joint/Target angle, Attention Temp, Autonomy Balance, Threat Load
      this.paramB = 55; // e.g., World-Model Horizon, Reasoning Depth, Fairness Weight, Shield Gain

      this.time = 0;
      this.dragging = false;
      this.lastX = 0;
      this.lastY = 0;
      this.pinchDist = 0;

      this.projectedNodes = [];
      this.hoveredNode = null;
      this.selectedNode = null;

      this.bindEvents();
      this.resize();
      window.addEventListener("resize", () => this.resize());
      this.loop = this.loop.bind(this);
      requestAnimationFrame(this.loop);
    }

    resize() {
      if (!this.canvas) return;
      const rect = this.canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(300, rect.width || 640);
      const h = Math.max(260, rect.height || 390);
      this.canvas.width = w * dpr;
      this.canvas.height = h * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.width = w;
      this.height = h;
    }

    setScene(sceneType, customTopic, customLabels) {
      this.sceneType = sceneType || "robotics";
      if (customTopic !== undefined) this.customTopic = customTopic;
      if (Array.isArray(customLabels)) this.customLabels = customLabels;
      this.selectedNode = null;
    }

    resetCamera() {
      this.yaw = 0.55;
      this.pitch = 0.36;
      this.zoom = 1.05;
      this.panX = 0;
      this.panY = 0;
      this.explode = 0;
    }

    bindEvents() {
      const c = this.canvas;
      c.addEventListener("mousedown", (e) => {
        this.dragging = true;
        this.moved = false;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
      });

      window.addEventListener("mousemove", (e) => {
        if (this.dragging) {
          const dx = e.clientX - this.lastX;
          const dy = e.clientY - this.lastY;
          if (Math.abs(dx) + Math.abs(dy) > 3) this.moved = true;
          if (e.shiftKey) {
            this.panX += dx;
            this.panY += dy;
          } else {
            this.yaw += dx * 0.0085;
            this.pitch = Math.max(-1.35, Math.min(1.35, this.pitch + dy * 0.0085));
          }
          this.lastX = e.clientX;
          this.lastY = e.clientY;
        } else {
          this.handleHover(e.clientX, e.clientY);
        }
      });

      window.addEventListener("mouseup", (e) => {
        if (this.dragging && !this.moved) {
          this.handleClick(e.clientX, e.clientY);
        }
        this.dragging = false;
      });

      c.addEventListener("wheel", (e) => {
        e.preventDefault();
        const factor = e.deltaY > 0 ? 0.91 : 1.09;
        this.zoom = Math.max(0.45, Math.min(3.0, this.zoom * factor));
      }, { passive: false });

      // Touch Orbit & Pinch Zoom
      c.addEventListener("touchstart", (e) => {
        if (e.touches.length === 1) {
          this.dragging = true;
          this.moved = false;
          this.lastX = e.touches[0].clientX;
          this.lastY = e.touches[0].clientY;
        } else if (e.touches.length === 2) {
          this.dragging = false;
          this.pinchDist = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
        }
      }, { passive: true });

      c.addEventListener("touchmove", (e) => {
        if (e.touches.length === 1 && this.dragging) {
          const dx = e.touches[0].clientX - this.lastX;
          const dy = e.touches[0].clientY - this.lastY;
          if (Math.abs(dx) + Math.abs(dy) > 4) this.moved = true;
          this.yaw += dx * 0.009;
          this.pitch = Math.max(-1.35, Math.min(1.35, this.pitch + dy * 0.009));
          this.lastX = e.touches[0].clientX;
          this.lastY = e.touches[0].clientY;
        } else if (e.touches.length === 2 && this.pinchDist > 0) {
          const dist = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          this.zoom = Math.max(0.45, Math.min(3.0, this.zoom * (dist / this.pinchDist)));
          this.pinchDist = dist;
        }
      }, { passive: true });

      c.addEventListener("touchend", () => {
        this.dragging = false;
        this.pinchDist = 0;
      });

      // Keyboard control when canvas focused
      c.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") { this.yaw -= 0.12; e.preventDefault(); }
        else if (e.key === "ArrowRight") { this.yaw += 0.12; e.preventDefault(); }
        else if (e.key === "ArrowUp") { this.pitch = Math.max(-1.35, this.pitch - 0.1); e.preventDefault(); }
        else if (e.key === "ArrowDown") { this.pitch = Math.min(1.35, this.pitch + 0.1); e.preventDefault(); }
        else if (e.key === "+" || e.key === "=") { this.zoom = Math.min(3.0, this.zoom * 1.12); e.preventDefault(); }
        else if (e.key === "-") { this.zoom = Math.max(0.45, this.zoom * 0.89); e.preventDefault(); }
        else if (e.key === "0") { this.resetCamera(); e.preventDefault(); }
        else if (e.key === "Enter" || e.key === " ") {
          // Cycle selection through nodes for keyboard/switch users!
          if (this.projectedNodes.length > 0) {
            const idx = this.selectedNode
              ? (this.projectedNodes.findIndex((n) => n.id === this.selectedNode.id) + 1) % this.projectedNodes.length
              : 0;
            this.selectNodeObj(this.projectedNodes[idx]);
          }
          e.preventDefault();
        }
      });
    }

    findNodeAt(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const mx = clientX - rect.left;
      const my = clientY - rect.top;
      if (mx < 0 || my < 0 || mx > rect.width || my > rect.height) return null;

      // Check front-most first
      for (let i = this.projectedNodes.length - 1; i >= 0; i--) {
        const n = this.projectedNodes[i];
        const dist = Math.hypot(mx - n.sx, my - n.sy);
        if (dist <= Math.max(12, n.sr + 5)) return n;
      }
      return null;
    }

    handleHover(clientX, clientY) {
      const hit = this.findNodeAt(clientX, clientY);
      if (hit && (!this.hoveredNode || this.hoveredNode.id !== hit.id)) {
        this.hoveredNode = hit;
        this.sonifier.playNodeTone(
          (hit.sx / this.width) * 2 - 1,
          (hit.sy / this.height) * 2 - 1,
          hit.rz / 240,
          hit.kind
        );
      } else if (!hit) {
        this.hoveredNode = null;
      }
    }

    handleClick(clientX, clientY) {
      const hit = this.findNodeAt(clientX, clientY);
      if (hit) this.selectNodeObj(hit);
    }

    selectNodeObj(node) {
      this.selectedNode = node;
      this.sonifier.playNodeTone(
        (node.sx / this.width) * 2 - 1,
        (node.sy / this.height) * 2 - 1,
        node.rz / 240,
        node.kind
      );
      this.onSelectNode(node);
    }

    project(pt) {
      const ex = 1 + this.explode * 0.85;
      const scaled = { x: pt.x * ex, y: pt.y * ex, z: pt.z * ex };
      const r = rotate3D(scaled, this.yaw, this.pitch);
      const fov = 440 * this.zoom;
      const viewerDist = 420;
      const denom = Math.max(60, viewerDist + r.z);
      const scale = fov / denom;
      return {
        sx: this.width * 0.5 + this.panX + r.x * scale,
        sy: this.height * 0.54 + this.panY + r.y * scale,
        scale,
        rz: r.z
      };
    }

    buildSceneGeometry() {
      const nodes = [];
      const links = [];
      const t = this.time;
      const a = this.paramA / 100;
      const b = this.paramB / 100;

      if (this.sceneType === "robotics") {
        // 4-DOF Articulated Robot Arm + World Model Predictive Rollout + LiDAR Voxels
        const base = { x: 0, y: 85, z: 0 };
        const rotBase = (a - 0.5) * Math.PI * 1.6;
        const shoulderAng = -0.95 - b * 0.45 + Math.sin(t * 1.4) * 0.12;
        const elbowAng = 0.75 + b * 0.55 + Math.cos(t * 1.4) * 0.14;

        const L1 = 82, L2 = 74, L3 = 44;
        const j1 = { x: 0, y: 45, z: 0 };
        const r1 = Math.cos(shoulderAng) * L1;
        const j2 = {
          x: Math.cos(rotBase) * r1,
          y: j1.y + Math.sin(shoulderAng) * L1,
          z: Math.sin(rotBase) * r1
        };
        const r2 = r1 + Math.cos(shoulderAng + elbowAng) * L2;
        const j3 = {
          x: Math.cos(rotBase) * r2,
          y: j2.y + Math.sin(shoulderAng + elbowAng) * L2,
          z: Math.sin(rotBase) * r2
        };
        const r3 = r2 + Math.cos(shoulderAng + elbowAng + 0.4) * L3;
        const ee = {
          x: Math.cos(rotBase) * r3,
          y: j3.y + Math.sin(shoulderAng + elbowAng + 0.4) * L3,
          z: Math.sin(rotBase) * r3
        };

        const target = {
          x: Math.cos(rotBase + 0.28) * 135,
          y: -25 + (0.5 - b) * 70,
          z: Math.sin(rotBase + 0.28) * 135
        };

        nodes.push(
          { id: "rb-base", x: base.x, y: base.y, z: base.z, r: 17, color: "#4fd1c5", label: "Actuator Base (Torque Sensor)", detail: "Grounds kinematic chain & measures reaction torque.", kind: "joint" },
          { id: "rb-j1", x: j1.x, y: j1.y, z: j1.z, r: 13, color: "#38bdf8", label: "Shoulder Yaw/Pitch Joint", detail: "Primary 2-axis rotary servo controlled by inverse kinematics.", kind: "joint" },
          { id: "rb-j2", x: j2.x, y: j2.y, z: j2.z, r: 12, color: "#818cf8", label: "Elbow Articulation", detail: "Computes Jacobian transpose velocity toward manipulation goal.", kind: "joint" },
          { id: "rb-j3", x: j3.x, y: j3.y, z: j3.z, r: 10, color: "#a78bfa", label: "6-Axis Wrist & Tactile Array", detail: "Fuses proprioception with visual world-model feedback.", kind: "joint" },
          { id: "rb-ee", x: ee.x, y: ee.y, z: ee.z, r: 11, color: "#f6ad55", label: "Dexterous End-Effector", detail: "Current gripper pose executing action policy pi(a|s).", kind: "agent" },
          { id: "rb-goal", x: target.x, y: target.y, z: target.z, r: 14, color: "#48bb78", label: "Manipulation Goal Object", detail: "3D target state conditioned in latent world space.", kind: "goal" }
        );

        links.push(
          { from: base, to: j1, color: "#4fd1c5", width: 7 },
          { from: j1, to: j2, color: "#38bdf8", width: 6 },
          { from: j2, to: j3, color: "#818cf8", width: 5 },
          { from: j3, to: ee, color: "#a78bfa", width: 4 }
        );

        // World Model Latent Rollout Trajectory (imagined future states)
        const steps = Math.max(3, Math.round(3 + b * 7));
        let prev = ee;
        for (let s = 1; s <= steps; s++) {
          const u = s / steps;
          const arcPt = {
            x: ee.x + (target.x - ee.x) * u,
            y: ee.y + (target.y - ee.y) * u - Math.sin(u * Math.PI) * 32,
            z: ee.z + (target.z - ee.z) * u
          };
          nodes.push({
            id: "wm-" + s,
            x: arcPt.x,
            y: arcPt.y,
            z: arcPt.z,
            r: 5,
            color: "#ffd166",
            label: "World-Model Step t+" + s,
            detail: "Latent state rollout s_(t+" + s + ") = f_theta(s, a) predicting collision-free path.",
            kind: "rollout"
          });
          links.push({ from: prev, to: arcPt, color: "rgba(255, 209, 102, 0.75)", width: 2, pulse: true });
          prev = arcPt;
        }

        // Voxel Perception Pillars
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2 + 0.4;
          const vx = Math.cos(ang) * 145;
          const vz = Math.sin(ang) * 145;
          nodes.push({
            id: "vox-" + i,
            x: vx,
            y: 78 - (i % 3) * 16,
            z: vz,
            r: 7,
            color: "rgba(96, 165, 250, 0.65)",
            label: "3D Occupancy Voxel #" + (i + 1),
            detail: "Depth/LiDAR occupancy cell encoding physical safety margin.",
            kind: "voxel"
          });
        }
      } else if (this.sceneType === "genai") {
        // Multimodal Transformer Attention & Multi-Agent Constellation
        const tokenNames = ["[Vision]", "Context", "Reason", "Verify", "Synthesize", "[Action]"];
        const layerZ = [-85, 0, 85];
        const layerNames = ["Multimodal Encoder", "Cross-Attention Reasoning", "Consensus Output"];
        const layerNodes = [[], [], []];

        for (let l = 0; l < 3; l++) {
          for (let k = 0; k < 6; k++) {
            const angle = (k / 6) * Math.PI * 2 + l * 0.25;
            const rad = 76 + l * 10;
            const pt = {
              id: `tf-${l}-${k}`,
              x: Math.cos(angle) * rad,
              y: (l - 1) * 72 + Math.sin(t * 2 + k) * 4,
              z: Math.sin(angle) * rad,
              r: l === 1 ? 10 : 8,
              color: l === 0 ? "#38bdf8" : l === 1 ? "#a78bfa" : "#4fd1c5",
              label: `${layerNames[l]}: ${tokenNames[k]}`,
              detail: ` Embedding vector d_k routed with attention temperature ${(0.2 + a * 1.4).toFixed(2)}.`,
              kind: "token"
            };
            nodes.push(pt);
            layerNodes[l].push(pt);
          }
        }

        // Attention arcs controlled by Param A & B
        for (let k = 0; k < 6; k++) {
          links.push({ from: layerNodes[0][k], to: layerNodes[1][k], color: "rgba(56, 189, 248, 0.55)", width: 2, pulse: true });
          links.push({ from: layerNodes[1][k], to: layerNodes[2][k], color: "rgba(79, 209, 197, 0.6)", width: 2, pulse: true });
          const cross = (k + Math.max(1, Math.round(a * 4))) % 6;
          links.push({ from: layerNodes[0][k], to: layerNodes[1][cross], color: "rgba(167, 139, 250, 0.45)", width: 1.8 });
        }

        // Orbiting Multi-Agent Specialists
        const agents = [
          { name: "Planner Agent", col: "#f6ad55", desc: "Decomposes open-ended goals into verifiable sub-tasks." },
          { name: "Retriever / Tool Agent", col: "#48bb78", desc: "Queries live literature, calculators, and grounded evidence." },
          { name: "Formal Verifier Agent", col: "#fc8181", desc: "Checks logical consistency and safety invariants before output." },
          { name: "Pedagogical Empathy Agent", col: "#ffd166", desc: "Adapts tone, modality, and scaffolding to the human learner." }
        ];
        agents.forEach((ag, idx) => {
          const ang = t * (0.45 + b * 0.5) + (idx / 4) * Math.PI * 2;
          const agNode = {
            id: "ag-" + idx,
            x: Math.cos(ang) * 152,
            y: Math.sin(ang * 2) * 28,
            z: Math.sin(ang) * 152,
            r: 13,
            color: ag.col,
            label: ag.name,
            detail: ag.desc,
            kind: "agent"
          };
          nodes.push(agNode);
          links.push({ from: agNode, to: layerNodes[1][idx % 6], color: ag.col, width: 2.2, pulse: true });
        });
      } else if (this.sceneType === "humancentered") {
        // 3D Pareto Fairness, Shared Autonomy & Alignment Surface
        const gridN = 5;
        const gridPts = [];
        for (let gx = 0; gx < gridN; gx++) {
          gridPts[gx] = [];
          for (let gz = 0; gz < gridN; gz++) {
            const u = (gx / (gridN - 1)) * 2 - 1;
            const v = (gz / (gridN - 1)) * 2 - 1;
            // Pareto dome shaped by Fairness (b) and Human Agency (a)
            const height = -58 + (u * u + v * v) * 46 - (b * 24 * Math.cos(u * 1.5) * Math.cos(v * 1.5));
            const pt = {
              id: `hc-${gx}-${gz}`,
              x: u * 115,
              y: height,
              z: v * 115,
              r: (gx === 2 && gz === 2) ? 13 : 7,
              color: (gx === 2 && gz === 2) ? "#48bb78" : "#4fd1c5",
              label: (gx === 2 && gz === 2)
                ? "Co-Persistent Human-AI Equilibrium"
                : `Demographic Cohort (${gx + 1},${gz + 1})`,
              detail: `Calibration parity ${(88 + b * 11).toFixed(1)}% | Human agency weight ${(a * 100).toFixed(0)}%.`,
              kind: "manifold"
            };
            gridPts[gx][gz] = pt;
            nodes.push(pt);
          }
        }
        for (let gx = 0; gx < gridN; gx++) {
          for (let gz = 0; gz < gridN; gz++) {
            if (gx + 1 < gridN) links.push({ from: gridPts[gx][gz], to: gridPts[gx + 1][gz], color: "rgba(79, 209, 197, 0.5)", width: 2 });
            if (gz + 1 < gridN) links.push({ from: gridPts[gx][gz], to: gridPts[gx][gz + 1], color: "rgba(167, 139, 250, 0.5)", width: 2 });
          }
        }
        const humanBeacon = {
          id: "hc-human",
          x: (a - 0.5) * 140,
          y: -115,
          z: 0,
          r: 15,
          color: "#ffd166",
          label: "Human Values & Cultural Sovereignty Anchor",
          detail: "Steers model objective toward inclusive Land-Grant & community benefit.",
          kind: "goal"
        };
        nodes.push(humanBeacon);
        links.push({ from: humanBeacon, to: gridPts[2][2], color: "#ffd166", width: 3, pulse: true });
      } else if (this.sceneType === "aisystems") {
        // AI Systems, Formal Safety Barrier & WSU-PNNL Cyber-Grid Defense
        const core = {
          id: "sys-core",
          x: 0, y: 0, z: 0, r: 18,
          color: "#4fd1c5",
          label: "Verified Neural-Grid Control Core",
          detail: "Quantized edge-ready inference engine protected by formal Lyapunov safety bounds.",
          kind: "shield"
        };
        nodes.push(core);

        const substations = [
          "CySER Zero-Trust Gateway",
          "PNNL Microgrid Inverter",
          "HPC Tensor Cluster",
          "EDA Neuromorphic Accelerator",
          "Off-Grid Solar Edge Node",
          "Hospital Critical Substation"
        ];
        const subNodes = [];
        substations.forEach((name, i) => {
          const ang = (i / 6) * Math.PI * 2 + t * 0.2;
          const sn = {
            id: "sub-" + i,
            x: Math.cos(ang) * 92,
            y: (i % 2 === 0 ? -24 : 24),
            z: Math.sin(ang) * 92,
            r: 10,
            color: "#38bdf8",
            label: name,
            detail: `Shield gain ${(b * 100).toFixed(0)}% | Telemetry latency ${(1.2 + (1 - b) * 4).toFixed(1)} ms.`,
            kind: "shield"
          };
          subNodes.push(sn);
          nodes.push(sn);
          links.push({ from: core, to: sn, color: "rgba(56, 189, 248, 0.7)", width: 2.5, pulse: true });
          if (i > 0) links.push({ from: subNodes[i - 1], to: sn, color: "rgba(72, 187, 120, 0.45)", width: 1.6 });
        });
        links.push({ from: subNodes[5], to: subNodes[0], color: "rgba(72, 187, 120, 0.45)", width: 1.6 });

        // Simulated Adversarial / Red-Team Perturbation Vectors deflected at shield radius
        const threats = Math.max(2, Math.round(2 + a * 5));
        for (let k = 0; k < threats; k++) {
          const ang = -t * 0.65 + (k / threats) * Math.PI * 2;
          const dist = 132 + Math.sin(t * 3 + k) * 14;
          const th = {
            id: "threat-" + k,
            x: Math.cos(ang) * dist,
            y: Math.cos(ang * 2) * 55,
            z: Math.sin(ang) * dist,
            r: 8,
            color: b > 0.4 ? "#f6ad55" : "#fc8181",
            label: "Adversarial Perturbation Vector #" + (k + 1),
            detail: b > 0.4
              ? "Contained & sanitized by input spectral norm filter."
              : "Warning: Increase Safety Shield Gain (Slider B) to harden boundary!",
            kind: "threat"
          };
          nodes.push(th);
          links.push({ from: th, to: subNodes[k % 6], color: "rgba(252, 129, 129, 0.45)", width: 1.5 });
        }
      } else if (this.sceneType === "research") {
        // Graduate Research, AgAID & Scientific Discovery Graph
        const center = {
          id: "res-thesis",
          x: 0, y: -10, z: 0, r: 17,
          color: "#a78bfa",
          label: "Core Research Hypothesis & Contribution",
          detail: "Testable causal claim bridging theoretical bounds with real-world empirical validation.",
          kind: "goal"
        };
        nodes.push(center);
        const pillars = [
          { name: "Literature & Prior Art Baseline", col: "#38bdf8", y: -75 },
          { name: "Ablation Matrix & Counterfactuals", col: "#4fd1c5", y: -35 },
          { name: "AgAID / PNNL Field Benchmark", col: "#48bb78", y: 25 },
          { name: "Statistical Reproducibility Pack", col: "#f6ad55", y: 65 },
          { name: "Open-Access Land-Grant Impact", col: "#ffd166", y: 5 }
        ];
        pillars.forEach((p, idx) => {
          const ang = (idx / pillars.length) * Math.PI * 2 + a * 2;
          const rad = 95 + b * 35;
          const nd = {
            id: "res-" + idx,
            x: Math.cos(ang) * rad,
            y: p.y,
            z: Math.sin(ang) * rad,
            r: 12,
            color: p.col,
            label: p.name,
            detail: "Click to integrate into your research paper or NSF/USDA grant blueprint.",
            kind: "agent"
          };
          nodes.push(nd);
          links.push({ from: center, to: nd, color: p.col, width: 2.5, pulse: true });
        });
      } else {
        // Universal Self-Designing 3D Concept Sculptor for ANY Custom Subject!
        const topic = (this.customTopic || "Universal Knowledge").toLowerCase();
        const labels = this.customLabels && this.customLabels.length >= 5
          ? this.customLabels
          : ["First Principles", "Core Mechanism", "Spatial Structure", "Applied Craft", "Mastery Synthesis", "Real-World Impact"];

        if (/chem|atom|molecul|quantum|physic|fusion|energ/.test(topic)) {
          // 3D Atomic / Molecular Orbital Sculpture
          const nucleus = {
            id: "uni-nuc", x: 0, y: 0, z: 0, r: 18, color: "#f6ad55",
            label: `${this.customTopic}: Core Principle / Nucleus`,
            detail: "Central conserved core governing interactions across orbitals.", kind: "goal"
          };
          nodes.push(nucleus);
          for (let orb = 0; orb < 3; orb++) {
            const tilt = (orb * Math.PI) / 3;
            for (let p = 0; p < 2; p++) {
              const ang = t * (1.2 + a) + p * Math.PI + orb;
              const rx = Math.cos(ang) * (95 + b * 35);
              const rz = Math.sin(ang) * (95 + b * 35);
              const el = {
                id: `orb-${orb}-${p}`,
                x: rx * Math.cos(tilt),
                y: rx * Math.sin(tilt),
                z: rz,
                r: 10,
                color: ["#4fd1c5", "#a78bfa", "#38bdf8"][orb],
                label: labels[(orb * 2 + p) % labels.length],
                detail: `Dynamic state node in ${this.customTopic} interactive model.`,
                kind: "agent"
              };
              nodes.push(el);
              links.push({ from: nucleus, to: el, color: "rgba(79, 209, 197, 0.45)", width: 1.8, pulse: true });
            }
          }
        } else if (/bio|dna|gene|med|health|garden|agri|plant|ecolog/.test(topic)) {
          // 3D Double Helix / Living Systems Lattice
          let prev1 = null, prev2 = null;
          for (let i = 0; i < 8; i++) {
            const u = i / 7;
            const ang = u * Math.PI * 2.4 + t * 0.6 + a * 2;
            const y = (u - 0.5) * 185;
            const rad = 62 + b * 28;
            const s1 = {
              id: "hx1-" + i, x: Math.cos(ang) * rad, y, z: Math.sin(ang) * rad, r: 9,
              color: "#48bb78", label: `${labels[i % labels.length]} (Strand A${i + 1})`,
              detail: `Living structural node for ${this.customTopic}.`, kind: "joint"
            };
            const s2 = {
              id: "hx2-" + i, x: Math.cos(ang + Math.PI) * rad, y, z: Math.sin(ang + Math.PI) * rad, r: 9,
              color: "#4fd1c5", label: `${labels[(i + 2) % labels.length]} (Strand B${i + 1})`,
              detail: `Complementary coupled mechanism in ${this.customTopic}.`, kind: "joint"
            };
            nodes.push(s1, s2);
            links.push({ from: s1, to: s2, color: "rgba(255, 209, 102, 0.65)", width: 2 });
            if (prev1) {
              links.push({ from: prev1, to: s1, color: "#48bb78", width: 2.5 });
              links.push({ from: prev2, to: s2, color: "#4fd1c5", width: 2.5 });
            }
            prev1 = s1; prev2 = s2;
          }
        } else {
          // Universal Geodesic Knowledge & Harmonic Concept Polyhedron
          const hub = {
            id: "uni-hub", x: 0, y: 0, z: 0, r: 17, color: "#4fd1c5",
            label: `${this.customTopic || "Custom Subject"}: Mastery Core`,
            detail: "Central mental model connecting every sub-skill without rote memorization.",
            kind: "goal"
          };
          nodes.push(hub);
          const count = labels.length;
          const ring = [];
          labels.forEach((lbl, i) => {
            const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
            const theta = Math.PI * (1 + Math.sqrt(5)) * i + a * 2;
            const rad = 102 + b * 32;
            const nd = {
              id: "uni-n-" + i,
              x: rad * Math.sin(phi) * Math.cos(theta),
              y: rad * Math.cos(phi),
              z: rad * Math.sin(phi) * Math.sin(theta),
              r: 11,
              color: ["#38bdf8", "#a78bfa", "#f6ad55", "#48bb78", "#ffd166", "#fc8181"][i % 6],
              label: lbl,
              detail: `Interactive pillar ${i + 1} of ${this.customTopic || "your custom subject"}. Click to focus tutoring here.`,
              kind: "agent"
            };
            ring.push(nd);
            nodes.push(nd);
            links.push({ from: hub, to: nd, color: "rgba(79, 209, 197, 0.55)", width: 2.2, pulse: true });
            if (i > 0) links.push({ from: ring[i - 1], to: nd, color: "rgba(167, 139, 250, 0.38)", width: 1.5 });
          });
        }
      }

      return { nodes, links };
    }

    drawFloorGrid(ctx) {
      const yFloor = 105;
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
      for (let g = -150; g <= 150; g += 50) {
        const p1 = this.project({ x: g, y: yFloor, z: -150 });
        const p2 = this.project({ x: g, y: yFloor, z: 150 });
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.stroke();

        const p3 = this.project({ x: -150, y: yFloor, z: g });
        const p4 = this.project({ x: 150, y: yFloor, z: g });
        ctx.beginPath();
        ctx.moveTo(p3.sx, p3.sy);
        ctx.lineTo(p4.sx, p4.sy);
        ctx.stroke();
      }
    }

    loop() {
      const reduced = document.body.classList.contains("reduced-motion");
      if (!reduced) {
        this.time += 0.016;
        if (this.autoRotate && !this.dragging) {
          this.yaw += 0.0045;
        }
      }

      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);
      this.drawFloorGrid(ctx);

      const { nodes, links } = this.buildSceneGeometry();

      // Draw 3D Links
      links.forEach((lnk) => {
        const p1 = this.project(lnk.from);
        const p2 = this.project(lnk.to);
        ctx.strokeStyle = lnk.color;
        ctx.lineWidth = Math.max(1, (lnk.width || 2) * ((p1.scale + p2.scale) * 0.5));
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.stroke();

        if (lnk.pulse && !reduced) {
          const u = (this.time * 0.75) % 1;
          const px = p1.sx + (p2.sx - p1.sx) * u;
          const py = p1.sy + (p2.sy - p1.sy) * u;
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(px, py, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Project & depth-sort nodes (back to front)
      const proj = nodes.map((n) => {
        const p = this.project(n);
        return Object.assign({}, n, {
          sx: p.sx,
          sy: p.sy,
          sr: Math.max(4, n.r * p.scale),
          rz: p.rz
        });
      });
      proj.sort((a, b) => b.rz - a.rz);
      this.projectedNodes = proj;

      const isLight = document.documentElement.getAttribute("data-theme") === "light";

      // Draw shaded 3D spheres & labels
      proj.forEach((n) => {
        const isSelected = this.selectedNode && this.selectedNode.id === n.id;
        const isHovered = this.hoveredNode && this.hoveredNode.id === n.id;

        if (isSelected || isHovered) {
          ctx.strokeStyle = "#ffd166";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(n.sx, n.sy, n.sr + 5, 0, Math.PI * 2);
          ctx.stroke();
        }

        const grad = ctx.createRadialGradient(
          n.sx - n.sr * 0.32,
          n.sy - n.sr * 0.32,
          n.sr * 0.12,
          n.sx,
          n.sy,
          n.sr
        );
        grad.addColorStop(0, "#ffffff");
        grad.addColorStop(0.35, n.color);
        grad.addColorStop(1, "rgba(8, 14, 28, 0.92)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(n.sx, n.sy, n.sr, 0, Math.PI * 2);
        ctx.fill();

        if (n.sr > 7.5 || isSelected || isHovered) {
          ctx.font = (isSelected || isHovered ? "700 " : "600 ") + "11px system-ui, sans-serif";
          const txt = n.label;
          const tw = ctx.measureText(txt).width;
          ctx.fillStyle = isLight ? "rgba(255,255,255,0.86)" : "rgba(11, 16, 32, 0.78)";
          ctx.fillRect(n.sx - tw * 0.5 - 4, n.sy - n.sr - 19, tw + 8, 15);
          ctx.fillStyle = isLight ? "#0f172a" : "#eef3ff";
          ctx.fillText(txt, n.sx - tw * 0.5, n.sy - n.sr - 8);
        }
      });

      requestAnimationFrame(this.loop);
    }
  }

  /* -------------------- Custom 3D/Parametric Instructor Avatar Studio -------------------- */
  class Avatar3DStudio {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.speaking = false;
      this.time = 0;
      this.yaw = 0;
      this.pitch = 0;
      this.dragging = false;
      this.lastX = 0;
      this.lastY = 0;

      this.config = {
        name: "Dr. Amina-7",
        archetype: "human", // human | android | hologram | companion-bot
        heritage: "afro-diasporic",
        skinTone: "#6b3e26",
        ageGroup: "educator", // child-peer | young-adult | educator | professor | wise-elder
        hairStyle: "locs-braids", // afro | locs-braids | twin-braids | flowing | short-taper | top-bun | hijab | turban | cyber-crest | none
        hairColor: "#1e1918",
        eyeColor: "#3b2818",
        outfit: "woven-traditional", // academic-regalia | lab-coat | woven-traditional | cozy-sweater | maker-apron | exo-suit | streetwear
        outfitColor: "#2b6cb0",
        accentColor: "#f6ad55",
        eyewear: "scholar-frames", // none | round-glasses | scholar-frames | ar-visor
        voiceRate: 1.0,
        voicePitch: 1.0,
        demeanor: "warm-socratic"
      };

      this.bindDrag();
      this.resize();
      window.addEventListener("resize", () => this.resize());
      this.render = this.render.bind(this);
      requestAnimationFrame(this.render);
    }

    resize() {
      if (!this.canvas) return;
      const rect = this.canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(240, rect.width || 280);
      const h = Math.max(200, rect.height || 235);
      this.canvas.width = w * dpr;
      this.canvas.height = h * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.width = w;
      this.height = h;
    }

    bindDrag() {
      const c = this.canvas;
      c.addEventListener("mousedown", (e) => {
        this.dragging = true;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
      });
      window.addEventListener("mousemove", (e) => {
        if (!this.dragging) return;
        this.yaw = Math.max(-0.55, Math.min(0.55, this.yaw + (e.clientX - this.lastX) * 0.01));
        this.pitch = Math.max(-0.35, Math.min(0.35, this.pitch + (e.clientY - this.lastY) * 0.01));
        this.lastX = e.clientX;
        this.lastY = e.clientY;
      });
      window.addEventListener("mouseup", () => { this.dragging = false; });
    }

    setConfig(partial) {
      Object.assign(this.config, partial);
    }

    render() {
      const reduced = document.body.classList.contains("reduced-motion");
      if (!reduced) this.time += 0.03;

      const ctx = this.ctx;
      const w = this.width, h = this.height;
      ctx.clearRect(0, 0, w, h);

      const cfg = this.config;
      const breath = reduced ? 0 : Math.sin(this.time * 1.4) * 2.5;
      const turnX = this.yaw * 26 + (reduced ? 0 : Math.sin(this.time * 0.55) * 3);
      const turnY = this.pitch * 16 + breath;

      const cx = w * 0.5;
      const cy = h * 0.45 + turnY;
      const isChild = cfg.ageGroup === "child-peer";
      const isElder = cfg.ageGroup === "wise-elder";
      const headRx = isChild ? 40 : 42;
      const headRy = isChild ? 42 : 49;

      // Ambient Halo / Co-Persistence Ring
      ctx.save();
      ctx.strokeStyle = cfg.archetype === "hologram" ? "rgba(56, 189, 248, 0.55)" : "rgba(79, 209, 197, 0.28)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 5, 76, 22, 0.12, 0, Math.PI * 2);
      ctx.stroke();

      if (cfg.archetype === "hologram") {
        ctx.globalAlpha = 0.84;
      }

      // Back hair (if flowing / afro / locs)
      const hairCol = isElder && cfg.hairColor === "#1e1918" ? "#cbd5e1" : cfg.hairColor;
      ctx.fillStyle = hairCol;
      if (cfg.hairStyle === "afro") {
        ctx.beginPath();
        ctx.arc(cx - turnX * 0.15, cy - 8, 62, 0, Math.PI * 2);
        ctx.fill();
      } else if (cfg.hairStyle === "flowing") {
        ctx.beginPath();
        ctx.roundRect(cx - 50 - turnX * 0.1, cy - 32, 100, 108, 28);
        ctx.fill();
      } else if (cfg.hairStyle === "hijab") {
        ctx.fillStyle = cfg.accentColor;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 12, 56, 66, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Shoulders & Outfit
      const torsoY = cy + 56;
      ctx.fillStyle = cfg.outfitColor;
      ctx.beginPath();
      ctx.moveTo(cx - 78, h + 10);
      ctx.quadraticCurveTo(cx - 72, torsoY, cx - 24, torsoY - 4);
      ctx.lineTo(cx + 24, torsoY - 4);
      ctx.quadraticCurveTo(cx + 72, torsoY, cx + 78, h + 10);
      ctx.closePath();
      ctx.fill();

      // Outfit Cultural / Academic / Cyber Details
      if (cfg.outfit === "woven-traditional") {
        // Geometric woven stole honoring Afro-diasporic / Indigenous / Andean / Global textile artistry
        ctx.fillStyle = cfg.accentColor;
        ctx.fillRect(cx - 34, torsoY - 2, 14, h - torsoY + 10);
        ctx.fillRect(cx + 20, torsoY - 2, 14, h - torsoY + 10);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.5;
        for (let y = torsoY + 6; y < h; y += 12) {
          ctx.beginPath();
          ctx.moveTo(cx - 34, y); ctx.lineTo(cx - 20, y + 6);
          ctx.moveTo(cx + 20, y); ctx.lineTo(cx + 34, y + 6);
          ctx.stroke();
        }
      } else if (cfg.outfit === "lab-coat" || cfg.outfit === "academic-regalia") {
        ctx.fillStyle = cfg.outfit === "lab-coat" ? "#f1f5f9" : "#1e293b";
        ctx.beginPath();
        ctx.moveTo(cx - 28, torsoY - 4);
        ctx.lineTo(cx, torsoY + 38);
        ctx.lineTo(cx + 28, torsoY - 4);
        ctx.strokeStyle = cfg.accentColor;
        ctx.lineWidth = 4;
        ctx.stroke();
      } else if (cfg.outfit === "exo-suit" || cfg.archetype === "android" || cfg.archetype === "companion-bot") {
        ctx.strokeStyle = "#4fd1c5";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, torsoY + 24, 12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "rgba(79, 209, 197, 0.45)";
        ctx.fill();
      }

      // Neck
      const baseTone = cfg.archetype === "android"
        ? "#94a3b8"
        : cfg.archetype === "hologram"
        ? "#38bdf8"
        : cfg.archetype === "companion-bot"
        ? "#e2e8f0"
        : cfg.skinTone;

      ctx.fillStyle = baseTone;
      ctx.fillRect(cx - 14, cy + 34, 28, 26);

      // 3D Shaded Head
      if (cfg.archetype === "companion-bot") {
        const botGrad = ctx.createLinearGradient(cx - 46, cy - 40, cx + 46, cy + 40);
        botGrad.addColorStop(0, "#f8fafc");
        botGrad.addColorStop(1, "#94a3b8");
        ctx.fillStyle = botGrad;
        ctx.beginPath();
        ctx.roundRect(cx - 46 + turnX * 0.2, cy - 38, 92, 74, 22);
        ctx.fill();
        // Friendly Visor Faceplate
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.roundRect(cx - 36 + turnX * 0.35, cy - 24, 72, 42, 12);
        ctx.fill();
        // Glowing LED Eyes
        const blink = !reduced && (Math.sin(this.time * 0.9) > 0.985);
        ctx.fillStyle = "#4fd1c5";
        ctx.fillRect(cx - 22 + turnX * 0.45, cy - 10, 14, blink ? 2 : 10);
        ctx.fillRect(cx + 8 + turnX * 0.45, cy - 10, 14, blink ? 2 : 10);
        // LED Voice Equalizer Mouth
        const openH = this.speaking ? 4 + Math.abs(Math.sin(this.time * 6)) * 10 : 3;
        ctx.fillStyle = cfg.accentColor;
        ctx.fillRect(cx - 14 + turnX * 0.45, cy + 8, 28, openH);
      } else {
        const headGrad = ctx.createRadialGradient(
          cx - 14 + turnX * 0.3,
          cy - 16,
          8,
          cx,
          cy,
          headRy * 1.15
        );
        headGrad.addColorStop(0, baseTone);
        headGrad.addColorStop(0.82, baseTone);
        headGrad.addColorStop(1, "rgba(0,0,0,0.45)");

        ctx.fillStyle = headGrad;
        ctx.beginPath();
        ctx.ellipse(cx + turnX * 0.18, cy, headRx, headRy, 0, 0, Math.PI * 2);
        ctx.fill();

        // Android cybernetic seam lines
        if (cfg.archetype === "android") {
          ctx.strokeStyle = "rgba(79, 209, 197, 0.7)";
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(cx - 32 + turnX * 0.2, cy + 4);
          ctx.lineTo(cx - 16 + turnX * 0.3, cy + 16);
          ctx.moveTo(cx + 32 + turnX * 0.2, cy + 4);
          ctx.lineTo(cx + 16 + turnX * 0.3, cy + 16);
          ctx.stroke();
        }

        // Hair / Headwear Foreground
        ctx.fillStyle = hairCol;
        if (cfg.hairStyle === "locs-braids" || cfg.hairStyle === "twin-braids") {
          ctx.beginPath();
          ctx.arc(cx + turnX * 0.18, cy - 18, headRx + 3, Math.PI, Math.PI * 2);
          ctx.fill();
          for (let side of [-1, 1]) {
            for (let b = 0; b < (cfg.hairStyle === "twin-braids" ? 1 : 3); b++) {
              const bx = cx + side * (34 + b * 6) + turnX * 0.1;
              for (let seg = 0; seg < 7; seg++) {
                ctx.beginPath();
                ctx.ellipse(bx, cy - 10 + seg * 11, 5.5, 6.5, 0, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }
        } else if (cfg.hairStyle === "short-taper" || cfg.hairStyle === "afro" || cfg.hairStyle === "flowing") {
          ctx.beginPath();
          ctx.ellipse(cx + turnX * 0.18, cy - 26, headRx + 2, 24, 0, Math.PI, Math.PI * 2);
          ctx.fill();
        } else if (cfg.hairStyle === "top-bun") {
          ctx.beginPath();
          ctx.arc(cx + turnX * 0.1, cy - 54, 18, 0, Math.PI * 2);
          ctx.ellipse(cx + turnX * 0.18, cy - 26, headRx + 1, 22, 0, Math.PI, Math.PI * 2);
          ctx.fill();
        } else if (cfg.hairStyle === "turban") {
          ctx.fillStyle = cfg.accentColor;
          ctx.beginPath();
          ctx.ellipse(cx + turnX * 0.18, cy - 28, headRx + 9, 28, -0.06, 0, Math.PI * 2);
          ctx.fill();
        } else if (cfg.hairStyle === "hijab") {
          ctx.strokeStyle = cfg.accentColor;
          ctx.lineWidth = 11;
          ctx.beginPath();
          ctx.ellipse(cx + turnX * 0.18, cy + 2, headRx + 4, headRy + 4, 0, 0, Math.PI * 2);
          ctx.stroke();
        } else if (cfg.hairStyle === "cyber-crest") {
          ctx.fillStyle = "#4fd1c5";
          ctx.beginPath();
          ctx.roundRect(cx - 8 + turnX * 0.2, cy - 58, 16, 26, 6);
          ctx.fill();
        }

        // Eyes & Blink
        const eyeXOff = 15;
        const eyeY = cy - 4;
        const fx = cx + turnX * 0.42;
        const blinking = !reduced && (Math.sin(this.time * 0.85) > 0.985);
        const eyeR = isChild ? 6.2 : 5.0;

        for (let dir of [-1, 1]) {
          const ex = fx + dir * eyeXOff;
          // Eyebrow
          ctx.strokeStyle = hairCol;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.quadraticCurveTo(ex - 7, eyeY - 11, ex + 7, eyeY - 10);
          ctx.moveTo(ex - 8, eyeY - 9);
          ctx.quadraticCurveTo(ex, eyeY - 13 - (this.speaking ? 2 : 0), ex + 8, eyeY - 9);
          ctx.stroke();

          if (blinking) {
            ctx.beginPath();
            ctx.moveTo(ex - 6, eyeY);
            ctx.lineTo(ex + 6, eyeY);
            ctx.stroke();
          } else {
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.ellipse(ex, eyeY, eyeR + 2, eyeR, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = cfg.archetype === "android" || cfg.archetype === "hologram" ? "#38bdf8" : cfg.eyeColor;
            ctx.beginPath();
            ctx.arc(ex + turnX * 0.05, eyeY, eyeR * 0.68, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(ex - 1.5, eyeY - 1.5, 1.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Gentle Elder Wisdom Lines
        if (isElder) {
          ctx.strokeStyle = "rgba(0,0,0,0.24)";
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(fx - 12, cy - 22); ctx.lineTo(fx + 12, cy - 22);
          ctx.moveTo(fx - 18, cy + 12); ctx.quadraticCurveTo(fx - 22, cy + 20, fx - 15, cy + 26);
          ctx.moveTo(fx + 18, cy + 12); ctx.quadraticCurveTo(fx + 22, cy + 20, fx + 15, cy + 26);
          ctx.stroke();
        }

        // Nose
        ctx.strokeStyle = "rgba(0,0,0,0.28)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(fx, eyeY + 3);
        ctx.lineTo(fx + (turnX >= 0 ? 3 : -3), cy + 11);
        ctx.lineTo(fx - 2, cy + 12);
        ctx.stroke();

        // Expressive Mouth & Lip-Sync
        const mouthY = cy + 24;
        if (this.speaking) {
          const open = 3 + Math.abs(Math.sin(this.time * 5.8)) * 7;
          ctx.fillStyle = "#3b1219";
          ctx.beginPath();
          ctx.ellipse(fx, mouthY, 9, open, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = "rgba(30, 10, 15, 0.72)";
          ctx.lineWidth = 2.3;
          ctx.beginPath();
          ctx.moveTo(fx - 10, mouthY - 1);
          ctx.quadraticCurveTo(fx, mouthY + 6, fx + 10, mouthY - 1);
          ctx.stroke();
        }

        // Eyewear / AR Visor
        if (cfg.eyewear === "round-glasses" || cfg.eyewear === "scholar-frames") {
          ctx.strokeStyle = cfg.accentColor;
          ctx.lineWidth = 2;
          for (let dir of [-1, 1]) {
            const ex = fx + dir * eyeXOff;
            ctx.beginPath();
            if (cfg.eyewear === "round-glasses") {
              ctx.arc(ex, eyeY, 10, 0, Math.PI * 2);
            } else {
              ctx.roundRect(ex - 11, eyeY - 8, 22, 16, 4);
            }
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.moveTo(fx - 4, eyeY - 1);
          ctx.lineTo(fx + 4, eyeY - 1);
          ctx.stroke();
        } else if (cfg.eyewear === "ar-visor") {
          ctx.fillStyle = "rgba(56, 189, 248, 0.36)";
          ctx.strokeStyle = "#4fd1c5";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(fx - 31, eyeY - 10, 62, 19, 8);
          ctx.fill();
          ctx.stroke();
        }
      }

      // Hologram scanlines
      if (cfg.archetype === "hologram") {
        ctx.fillStyle = "rgba(56, 189, 248, 0.09)";
        for (let sy = 0; sy < h; sy += 5) {
          ctx.fillRect(0, sy, w, 1.5);
        }
      }

      ctx.restore();
      requestAnimationFrame(this.render);
    }
  }

  global.OmniEngine3D = {
    SpatialSonifier,
    Sim3DEngine,
    Avatar3DStudio
  };
})(window);
