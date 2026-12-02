import { themes as registry } from '../design/themes.ts';
export interface Entry {
    name: string;
    kind: "folder" | "file";
    children?: Entry[];
    type?: string;
    size?: string;
    location?: string;
    updated?: string;
    icon?: string;
    body?: string;
    url?: string;
    source?: string;
}
export const themes: string[] = Object.keys(registry);
export const icons: Record<string, string> = {
    folder: `<svg viewBox="0 0 24 24"><path d="M3.5 7.5a2 2 0 0 1 2-2h4l1.8 2H18.5a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"></path></svg>`,
    file: `<svg viewBox="0 0 24 24"><path d="M8 3.5h6l4 4v13H8a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2z"></path><path d="M14 3.5v4h4"></path></svg>`,
    image: `<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="14" rx="2"></rect><circle cx="9" cy="10" r="1.5"></circle><path d="m20 15-4-4-6 6-2-2-4 4"></path></svg>`,
    code: `<svg viewBox="0 0 24 24"><path d="m8 9-4 3 4 3"></path><path d="m16 9 4 3-4 3"></path><path d="m13.5 6-3 12"></path></svg>`,
    data: `<svg viewBox="0 0 24 24"><ellipse cx="12" cy="6" rx="6.5" ry="2.5"></ellipse><path d="M5.5 6v8c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5V6"></path><path d="M5.5 10c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5"></path></svg>`
};

/** Curated public resources, checked 3 December 2026. No live API calls. */
export const catalogueDate = "3 Dec 2026";
export const tree: Entry = {
    "name": "tegridydev",
    "kind": "folder",
    "children": [
        {
            "name": "Projects",
            "kind": "folder",
            "children": [
                {
                    "name": "agentic-pipeline",
                    "kind": "file",
                    "type": "Repository",
                    "url": "https://github.com/tegridydev/agentic-pipeline",
                    "body": "Local framework for building and running AI workflows.",
                    "source": "GitHub",
                    "icon": "code"
                },
                {
                    "name": "auto-md",
                    "kind": "file",
                    "type": "Repository",
                    "url": "https://github.com/tegridydev/auto-md",
                    "body": "Converts files, directories and GitHub repositories into Markdown for language model workflows.",
                    "source": "GitHub",
                    "icon": "code"
                },
                {
                    "name": "abstract-agent",
                    "kind": "file",
                    "type": "Repository",
                    "url": "https://github.com/tegridydev/abstract-agent",
                    "body": "Local research agents for exploring literature, novelty and research hypotheses.",
                    "source": "GitHub",
                    "icon": "code"
                },
                {
                    "name": "multi-agent-secops-llm",
                    "kind": "file",
                    "type": "Repository",
                    "url": "https://github.com/tegridydev/multi-agent-secops-llm",
                    "body": "Experiments with multiple language models for defensive security analysis and reporting.",
                    "source": "GitHub",
                    "icon": "code"
                },
                {
                    "name": "physical-security-dev",
                    "kind": "file",
                    "type": "Repository",
                    "url": "https://github.com/tegridydev/physical-security-dev",
                    "body": "Development notes covering physical security systems, CCTV and access control.",
                    "source": "GitHub",
                    "icon": "code"
                },
                {
                    "name": "python-OSINT-notebook",
                    "kind": "file",
                    "type": "Repository",
                    "url": "https://github.com/tegridydev/python-OSINT-notebook",
                    "body": "Python notes and utilities for open source intelligence workflows.",
                    "source": "GitHub",
                    "icon": "code"
                },
                {
                    "name": "dnd-llm-game",
                    "kind": "file",
                    "type": "Repository",
                    "url": "https://github.com/tegridydev/dnd-llm-game",
                    "body": "An experiment in using local language models for tabletop role playing.",
                    "source": "GitHub",
                    "icon": "code"
                },
                {
                    "name": "tegridy",
                    "kind": "file",
                    "type": "Repository",
                    "url": "https://github.com/tegridydev/tegridy",
                    "body": "Personal writing, research notes and supporting experiments.",
                    "source": "GitHub",
                    "icon": "code"
                }
            ]
        },
        {
            "name": "Research",
            "kind": "folder",
            "children": [
                {
                    "name": "RLTPF",
                    "kind": "file",
                    "type": "Repository",
                    "url": "https://github.com/tegridydev/RLTPF",
                    "body": "Research into reinforcement learning from thought process feedback.",
                    "source": "GitHub",
                    "icon": "code"
                },
                {
                    "name": "Local AI Memory",
                    "kind": "file",
                    "type": "Research note",
                    "url": "https://github.com/tegridydev/tegridy/blob/main/research/agents/local-assistants-and-memory/local-assistants-and-memory.md",
                    "body": "Studies retrieval and temporal validity in local assistant memory.",
                    "source": "GitHub",
                    "icon": "file"
                },
                {
                    "name": "Transformer Memory",
                    "kind": "file",
                    "type": "Research note",
                    "url": "https://github.com/tegridydev/tegridy/blob/main/research/transformers/reflective-transformer-memory-and-adaptation/reflective-transformer-memory-and-adaptation.md",
                    "body": "Experiments on memory retrieval and adaptation with explicit evaluation boundaries.",
                    "source": "GitHub",
                    "icon": "file"
                },
                {
                    "name": "Swarm Sequence Generation",
                    "kind": "file",
                    "type": "Research note",
                    "url": "https://github.com/tegridydev/tegridy/blob/main/research/agents/swarm-and-collective-agent-concepts/swarm-and-collective-agent-concepts.md",
                    "body": "Tests neighbour coupling in a small sequence generation setting.",
                    "source": "GitHub",
                    "icon": "file"
                },
                {
                    "name": "mixture-of-persona-research",
                    "kind": "file",
                    "type": "Repository",
                    "url": "https://github.com/tegridydev/mixture-of-persona-research",
                    "body": "Explores multiple perspectives as a framework for AI decision making.",
                    "source": "GitHub",
                    "icon": "code"
                }
            ]
        },
        {
            "name": "Datasets",
            "kind": "folder",
            "children": [
                {
                    "name": "opensec-triage",
                    "kind": "file",
                    "type": "Dataset",
                    "url": "https://huggingface.co/datasets/tegridydev/opensec-triage",
                    "body": "Contextual security alert examples for evaluating evidence based triage.",
                    "source": "Hugging Face",
                    "icon": "data"
                },
                {
                    "name": "infosec-tool-output",
                    "kind": "file",
                    "type": "Dataset",
                    "url": "https://huggingface.co/datasets/tegridydev/infosec-tool-output",
                    "body": "Structured security tool outputs for defensive analysis and agent research.",
                    "source": "Hugging Face",
                    "icon": "data"
                },
                {
                    "name": "open-malsec",
                    "kind": "file",
                    "type": "Dataset",
                    "url": "https://huggingface.co/datasets/tegridydev/open-malsec",
                    "body": "Cybersecurity corpus spanning malicious communications, vulnerabilities and fraud.",
                    "source": "Hugging Face",
                    "icon": "data"
                },
                {
                    "name": "research-papers",
                    "kind": "file",
                    "type": "Dataset",
                    "url": "https://huggingface.co/datasets/tegridydev/research-papers",
                    "body": "Academic documents for classification, OCR and multimodal research.",
                    "source": "Hugging Face",
                    "icon": "data"
                },
                {
                    "name": "open-books",
                    "kind": "file",
                    "type": "Dataset",
                    "url": "https://huggingface.co/datasets/tegridydev/open-books",
                    "body": "Public dataset repository. See the source for available files and usage terms.",
                    "source": "Hugging Face",
                    "icon": "data"
                },
                {
                    "name": "alignments",
                    "kind": "file",
                    "type": "Dataset",
                    "url": "https://huggingface.co/datasets/tegridydev/alignments",
                    "body": "Public dataset repository. See the source for contents and documentation.",
                    "source": "Hugging Face",
                    "icon": "data"
                }
            ]
        },
        {
            "name": "Writing",
            "kind": "folder",
            "children": [
                {
                    "name": "If an AI spots a cyberattack, should it have to ask before it acts?",
                    "kind": "file",
                    "type": "Article",
                    "url": "https://huggingface.co/blog/tegridydev/autonomous-agentic-cyber-warfare",
                    "body": "Examines human approval, automation and response latency through a simulated security review queue.",
                    "source": "Hugging Face",
                    "icon": "file",
                    "updated": "21 Nov 2026"
                },
                {
                    "name": "AI Agents List [2026]",
                    "kind": "file",
                    "type": "Article",
                    "url": "https://huggingface.co/blog/tegridydev/ai-agents-list-2026-frameworks-agentic-harnesses",
                    "body": "A directory of agent frameworks, harnesses and related developer tooling.",
                    "source": "Hugging Face",
                    "icon": "file"
                },
                {
                    "name": "So, let’s make our own dataset",
                    "kind": "file",
                    "type": "Article",
                    "url": "https://huggingface.co/blog/tegridydev/so-lets-make-our-own-dataset",
                    "body": "A practical article about creating datasets.",
                    "source": "Hugging Face",
                    "icon": "file"
                },
                {
                    "name": "Research Papers Dataset",
                    "kind": "file",
                    "type": "Article",
                    "url": "https://huggingface.co/blog/tegridydev/research-papers-dataset",
                    "body": "Notes on the research papers dataset and why it was created.",
                    "source": "Hugging Face",
                    "icon": "file",
                    "updated": "23 May 2026"
                },
                {
                    "name": "WTF is Fine-Tuning?",
                    "kind": "file",
                    "type": "Article",
                    "url": "https://huggingface.co/blog/tegridydev/fine-tuning-dev-intro-2025",
                    "body": "An introduction to model fine tuning for developers.",
                    "source": "Hugging Face",
                    "icon": "file",
                    "updated": "16 Feb 2025"
                },
                {
                    "name": "LLM Dataset Formats 101",
                    "kind": "file",
                    "type": "Article",
                    "url": "https://huggingface.co/blog/tegridydev/llm-dataset-formats-101-hugging-face",
                    "body": "A guide to selecting and structuring data formats for language model tasks.",
                    "source": "Hugging Face",
                    "icon": "file",
                    "updated": "1 Feb 2025"
                },
                {
                    "name": "Open Source AI Agents [2025]",
                    "kind": "file",
                    "type": "Article",
                    "url": "https://huggingface.co/blog/tegridydev/open-source-ai-agents-directory",
                    "body": "The earlier directory of open source agent projects.",
                    "source": "Hugging Face",
                    "icon": "file",
                    "updated": "21 Feb 2025"
                }
            ]
        },
        {
            "name": "Models",
            "kind": "folder",
            "children": [
                {
                    "name": "mechamap",
                    "kind": "file",
                    "type": "Repository",
                    "url": "https://github.com/tegridydev/mechamap",
                    "body": "A toolkit for exploring candidate neuron activations in transformer models.",
                    "source": "GitHub",
                    "icon": "code"
                },
                {
                    "name": "Mechanistic-Interpretability",
                    "kind": "file",
                    "type": "Repository",
                    "url": "https://github.com/tegridydev/Mechanistic-Interpretability",
                    "body": "A research knowledge base about understanding neural network mechanisms.",
                    "source": "GitHub",
                    "icon": "code"
                },
                {
                    "name": "Hugging Face model catalogue",
                    "kind": "file",
                    "type": "Profile",
                    "url": "https://huggingface.co/tegridydev",
                    "body": "The public profile listed no published models when this catalogue was compiled. Visit the profile for current releases.",
                    "source": "Hugging Face",
                    "icon": "file"
                }
            ],
            "body": "Model research and tools, not downloadable weights."
        },
        {
            "name": "Links",
            "kind": "folder",
            "children": [
                {
                    "name": "GitHub",
                    "kind": "file",
                    "type": "Profile",
                    "url": "https://github.com/tegridydev",
                    "body": "Public source code and repositories.",
                    "source": "GitHub",
                    "icon": "code"
                },
                {
                    "name": "Hugging Face",
                    "kind": "file",
                    "type": "Profile",
                    "url": "https://huggingface.co/tegridydev",
                    "body": "Open datasets, articles and community research.",
                    "source": "Hugging Face",
                    "icon": "file"
                },
                {
                    "name": "tegridydev.com",
                    "kind": "file",
                    "type": "Website",
                    "url": "https://tegridydev.com/",
                    "body": "Independent research, development, writing and contact links.",
                    "source": "Website",
                    "icon": "file"
                }
            ]
        }
    ],
    "body": "Open source development, independent research and nerdstuff."
};

export function publicSource(document: Document, entry: Entry, text = "View source ↗"): HTMLAnchorElement | null {
    if (!entry.url) return null;
    let url: URL;
    try { url = new URL(entry.url); } catch { return null; }
    if (url.protocol !== "https:" || !["github.com", "huggingface.co", "tegridydev.com"].includes(url.hostname) || url.username || url.password) return null;
    const link = document.createElement("a");
    link.href = url.href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.className = "ws-source-link";
    link.textContent = text;
    return link;
}
