# Chat-Based UI/UX Manifesto

This document outlines the core nomenclature and design principles for the chat-based interface. Adhering to these conventions ensures a consistent user experience and a shared language for design and development.

## 1. Header
The **Header** is the top section of the chat interface, containing context and global actions. It is composed of two main parts:

* **Top Bar**: The topmost row containing the side panel toggle and the title of the current phase or workspace.
* **Task Tabs**: A row of tabs below the Top Bar. These represent *global* actions or tasks that the user needs to perform (e.g., "Sign Document", "Upload ID"). They are not strictly tied to the immediate context of the current conversation.

## 2. Chat Thread
The **Chat Thread** is the scrollable conversation history where all interaction records live. It consists of two types of bubbles:

* **Static Bubble**: Standard, text-based chat messages (both user and AI).
* **Dynamic Bubble**: Complex, AI-generated UI components used strictly for *display purposes*. This includes elements like charts, data tables, and rich information displays. 
  * *Design Rule*: Dynamic Bubbles are strictly non-interactive regarding form submissions or actions. Users do not take actions within the Chat Thread.

## 3. Composer
The **Composer** is the area at the bottom of the interface where users construct their inputs, complete actions, and interact with the AI.

* **Suggestion Rail**: A row of pre-configured, context-aware, clickable actions positioned just above the input fields.
* **Static Input**: The standard text input field used for typing messages to the AI.
* **Dynamic Input**: Specialized input forms or controls tailored for specific AI-required actions (e.g., address inputs, credit card forms, date pickers).
  * *Design Rule*: All user actions and form submissions must happen within the Composer area. If a Dynamic Input is small enough, it may appear alongside the Static Input. However, if the Dynamic Input requires significant vertical space, it will hide and replace the Static Input entirely while the action is required.
