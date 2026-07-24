# Using NotebookLM for Tool SOPs - Quick Start Guide

## What is NotebookLM?

NotebookLM is Google's AI-powered note-taking system that:
- **Stores your documentation** securely
- **Makes it searchable** with AI assistance
- **Generates insights** from your notes
- **Creates study guides** automatically
- **Enables notebook-wide Q&A** about your tools

---

## Setting Up Your SOP Notebook

### Step 1: Create Your Notebook

1. Go to [notebooklm.google.com](https://notebooklm.google.com)
2. Sign in with your Google account
3. Click **"+ Create new notebook"**
4. Name it: **"Tools & SOPs - Infographic Factory"**

### Step 2: Upload Your SOP Documents

**Option A: Upload from files (Recommended)**
1. In your NotebookLM notebook, click **"Upload"** or **"+ Add source"**
2. Select files from: `/Users/bobbymanfredi/Developer/Apps/Digital Products Lab/SOPs/`
3. Upload these files:
   - `01-INFOGRAPHIC-FACTORY.md`
   - `SOP-TEMPLATE.md` (optional reference)

**Option B: Copy-Paste Content**
1. Open [01-INFOGRAPHIC-FACTORY.md](./01-INFOGRAPHIC-FACTORY.md) in your editor
2. Select all (Cmd+A)
3. Copy (Cmd+C)
4. In NotebookLM, click **"Add text"**
5. Paste the content

### Step 3: Organize Into Sections

NotebookLM automatically creates sections. You can add labels:
- Label as: "Infographic Factory"
- Tag with: "#tools", "#sops", "#generation"

---

## Using Your SOP Notebook

### Finding Information Quickly

Use the **Ask** feature (Q&A):

**Example questions:**
- "How do I render a single infographic?"
- "What are the npm scripts available?"
- "What should I do if Puppeteer won't launch?"
- "How do I create a custom plugin?"
- "What's the batch rendering syntax?"

NotebookLM will search your SOPs and provide answers with context.

### Creating Study Guides

1. Click **"Generate" → "Study Guide"**
2. NotebookLM creates a structured review of your tool usage
3. Great for:
   - Onboarding new team members
   - Quick reference reviews
   - Testing your understanding

### Creating Podcasts (Audio Notes)

1. Click **"Generate" → "Podcast"**
2. NotebookLM creates an audio deep-dive discussion
3. Perfect for:
   - Learning while commuting
   - Reviewing complex procedures
   - Passive reinforcement

---

## Adding More Tools to Your Notebook

### For Each New Tool

1. Create SOP file following the template:
   - Location: `/Users/bobbymanfredi/Developer/Apps/Digital Products Lab/SOPs/`
   - Naming: `02-TOOL-NAME.md`, `03-TOOL-NAME.md`, etc.

2. Upload to NotebookLM:
   - Click **"+ Add source"**
   - Upload the new SOP file
   - NotebookLM indexes it immediately

3. Ask questions across all tools

---

## Notebook Organization Strategy

### Folder Structure (Local)
```
SOPs/
├── SOP-TEMPLATE.md              # Template for new SOPs
├── 01-INFOGRAPHIC-FACTORY.md    # First tool SOP
├── 02-[NEXT-TOOL].md           # Future tools
├── 03-[ANOTHER-TOOL].md
└── README.md                     # Overview (optional)
```

### NotebookLM Organization

**Create multiple notebooks by category:**

Option 1: One notebook per tool
- Notebook 1: "Infographic Factory"
- Notebook 2: "[Tool 2]"
- Etc.

Option 2: One notebook for all tools (Recommended)
- Notebook: "Tools & SOPs"
- Upload all SOPs
- Ask questions about any tool
- Better for cross-tool integration knowledge

---

## Best Practices

### Writing SOPs for NotebookLM

1. **Be comprehensive but organized**
   - Use clear headings (# Overview, ## Usage)
   - NotebookLM indexes by headers
   - Improves search results

2. **Include step-by-step instructions**
   - Numbered steps are easy to find
   - Code blocks clearly marked
   - Example outputs shown

3. **Use tables for reference**
   - Scripts, options, parameters
   - NotebookLM displays these clearly

4. **Include troubleshooting sections**
   - NotebookLM excels at finding solutions
   - Ask "How do I fix X?" and it searches troubleshooting

5. **Cross-reference related tools**
   - "See also: [Other Tool]"
   - Helps with integration knowledge

### Using NotebookLM Effectively

1. **Ask specific questions**
   - ❌ "Tell me about the tool"
   - ✅ "How do I batch render with concurrency=4?"

2. **Use for learning paths**
   - Start with Study Guide
   - Then ask specific questions
   - Listen to Podcast for reinforcement

3. **Keep it updated**
   - When you update SOPs locally
   - Upload new version to NotebookLM
   - Delete old version

4. **Backup important notebooks**
   - Google Drive backs up automatically
   - Consider exporting as PDF annually

---

## Common Questions to Ask NotebookLM

### Getting Started
- "What are the prerequisites for [tool]?"
- "How do I install and set up [tool]?"
- "What's the quickest way to try [tool]?"

### Using the Tool
- "Explain the [script-name] command"
- "What should I do before batch rendering?"
- "How do I create a custom plugin?"

### Troubleshooting
- "Why is my render failing?"
- "How do I fix [error message]?"
- "My tool is running slowly. What should I do?"

### Advanced Usage
- "Show me the recommended workflow for [task]"
- "What plugins are available?"
- "How can I integrate this with [other-tool]?"

### Documentation
- "Generate a summary of [tool]"
- "Create a study guide for learning [tool]"
- "What are the key concepts I need to know?"

---

## Workflow: From Local SOP to NotebookLM

```
1. Write/Update SOP locally
   ↓
2. Test the procedures yourself
   ↓
3. Upload to NotebookLM (or paste content)
   ↓
4. Ask questions to verify it's accurate
   ↓
5. Use for reference/training
```

---

## Next Steps

1. **Right now:**
   - ✅ You have SOP template in `/SOPs/SOP-TEMPLATE.md`
   - ✅ You have Infographic Factory SOP in `/SOPs/01-INFOGRAPHIC-FACTORY.md`

2. **Next:**
   - Go to [notebooklm.google.com](https://notebooklm.google.com)
   - Create notebook: "Tools & SOPs"
   - Upload `01-INFOGRAPHIC-FACTORY.md`

3. **Then:**
   - Ask a test question: "What are the npm scripts available?"
   - Create a Study Guide
   - Listen to the Podcast

4. **As you create new tools:**
   - Document each one using the SOP template
   - Upload to NotebookLM
   - Build your knowledge base

---

## Pro Tips

💡 **Tip 1: Keyboard Shortcuts**
- In NotebookLM: Cmd+K to search notebooks
- Quick access to procedures while you're working

💡 **Tip 2: Sharing**
- Click "Share" on your notebook
- Give team members read-only access
- Perfect for onboarding

💡 **Tip 3: Exporting**
- Download notebook as PDF for archival
- Email to yourself as backup

💡 **Tip 4: Version Control**
- Keep numbered SOP files locally (01-, 02-, etc.)
- Easy to version and track changes
- Upload updated version to NotebookLM

💡 **Tip 5: Q&A Storage**
- NotebookLM saves your Q&A history
- Review past questions for patterns
- Learn what questions you ask most

---

**Resources:**
- [NotebookLM Official](https://notebooklm.google.com)
- [Google NotebookLM Help](https://support.google.com/notebooklm)
- [SOP Template](./SOP-TEMPLATE.md)
- [Infographic Factory SOP](./01-INFOGRAPHIC-FACTORY.md)

---

**Status**: Ready to use  
**Last Updated**: February 16, 2026
