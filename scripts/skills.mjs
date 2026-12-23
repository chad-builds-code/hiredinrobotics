// Skills and experience named in a posting. Each needs an explicit mention in the text.
export const SKILLS = [
  ['ros', 'ROS and ROS 2', /\bROS\s?-?[12]?\b(?!\s?AS)|Robot Operating System/], ['cpp', 'C++', /\bC\s?\/\s?C\+\+|C\+\+/], ['python', 'Python', /\bPython\b/i], ['rust', 'Rust', /\bRust\b(?! ?belt)/],
  ['pytorch', 'PyTorch', /\bPyTorch\b/i], ['jax', 'JAX', /\bJAX\b/], ['cuda', 'CUDA', /\bCUDA\b/i], ['rl', 'Reinforcement learning', /reinforcement learning/i], ['imitation', 'Imitation learning', /imitation learning|behaviou?r(al)? cloning/i], ['vla', 'Vision-language-action (VLA)', /vision[- ]language[- ]action|\bVLAs?\b/i],
  ['slam', 'SLAM', /\bSLAM\b/], ['cv', 'Computer vision', /computer vision/i], ['fusion', 'Sensor fusion', /sensor fusion/i], ['planning', 'Motion planning', /motion planning/i], ['mpc', 'Model predictive control', /model[- ]predictive control|\bMPC\b/],
  ['sim', 'Isaac Sim and MuJoCo', /\bIsaac (Sim|Lab|Gym)|\bMuJoCo\b/i], ['gazebo', 'Gazebo', /\bGazebo\b/], ['matlab', 'MATLAB and Simulink', /\bMATLAB\b|\bSimulink\b/i], ['linux', 'Linux', /\bLinux\b/i], ['k8s', 'Kubernetes', /\bKubernetes\b/i],
  ['rtos', 'Real-time operating systems', /\bRTOS\b|FreeRTOS|real[- ]time operating/i], ['can', 'CAN bus', /\bCAN\s?(bus|FD|open|protocol)|\bCAN,|, CAN\b/], ['ethercat', 'EtherCAT', /\bEtherCAT\b/i], ['plc', 'PLC programming', /\bPLCs?\b/], ['fpga', 'FPGA', /\bFPGAs?\b/],
  ['altium', 'Altium', /\bAltium\b/i], ['solidworks', 'SolidWorks', /\bSolid\s?Works\b/i], ['nx', 'Siemens NX', /\bSiemens NX\b|\bNX\b(?=[ ,.)/])/], ['gdt', 'GD&T', /\bGD&T\b/i], ['fea', 'Finite element analysis', /\bFEA\b|finite element/i],
  ['dfm', 'Design for manufacturing', /design for manufactur|\bDFMA?\b/i], ['safety', 'Functional safety', /functional safety|ISO\s?26262|ISO\s?13849|IEC\s?61508/i],
].map(([key, name, re]) => ({ key, name, re, slug: name.toLowerCase().replace(/\+/g, 'p').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }));
// Lower-case for mid-sentence use, unless it is a proper name.
export const inline = n => /^[A-Z][a-z]+[a-z-]*[ (-]/.test(n + ' ') && !/^(Python|Rust|Linux|Gazebo|Altium|Siemens|Kubernetes|Isaac)/.test(n) ? n[0].toLowerCase() + n.slice(1) : n;
export const skillsIn = (t = '') => SKILLS.filter(s => s.re.test(t)).map(s => s.key);
// The first stated minimum, such as "5+ years of experience".
export function years(t = '') {
  const m = t.match(/\b(\d{1,2})\s?(?:\+|(?:-|–|to)\s?\d{1,2}\+?)?\s?(?:or more )?years?(?:’|')?[^.\n]{0,60}?(?:experience|industry|working|developing|designing|building|hands-on|in )/i);
  return m && +m[1] >= 0 && +m[1] <= 20 ? +m[1] : null;
}
export const phd = (t = '') => /\bPh\.?\s?D\b|doctorate/i.test(t);
