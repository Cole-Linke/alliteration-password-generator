import { useMemo, useState} from 'react'
import { Modal, Button, Form } from 'react-bootstrap'
import './App.css'

// ----------------------------------------------------------
// Constants
// ----------------------------------------------------------

const API_URL = 'http://127.0.0.1:8000/generate'

const DEFAULT_OPTIONS = {
  includeCaps: false,
  customChar: { before: false, middle: false, after: false, beforeValue: "", middleValue: "", afterValue: "" } 
};

// ----------------------------------------------------------
// Main Application Component
// ----------------------------------------------------------

export default function App() {

  // ----------------------------------------------------------
  // State
  // ----------------------------------------------------------

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [showCustomizationModal, setShowCustomizationModal] = useState(false);

  const [showEditModal, setShowEditModal] = useState(false);
  const [editIndex, setEditIndex] = useState(null);
  const [editText, setEditText] = useState("");

  const [options, setOptions] = useState(DEFAULT_OPTIONS);
  const [slots, setSlots] = useState(["", "", "", ""])
  const [locked, setLocked] = useState([false, false, false, false])

  // ----------------------------------------------------------
  // Validation Helpers
  // ----------------------------------------------------------

  // Validate that edited word is non-empty and contains only letters
  function isValidEdit(word) {
    const value = word.trim();
    
    if (value === "") return false; 
    if (!/^[a-z]+$/i.test(value)) return false;

    return true;
  }

  // Validate that custom character input is either empty or contains no letters or spaces
  function isValidCustomChar(char) {
    const value = char.trim();

    if (value === "") return true; 
    if (/[a-z]/i.test(value)) return false;
    if (/\s/.test(value)) return false;

    return true;
  }

  // ----------------------------------------------------------
  // Derived Values
  // ----------------------------------------------------------

  // Capitalize a word if the option is enabled
  function capitalize(word) {
    return word ? word.charAt(0).toUpperCase() + word.slice(1) : "";
  }

  // Compute the final password based on locked words and customization options
  const password = useMemo(() => {

    const savedWords = [];

    // Add custom character at the beginning if enabled
    if (options.customChar.before && isValidCustomChar(options.customChar.beforeValue)) {
      savedWords.push(options.customChar.beforeValue.trim());
    }

    // Add locked words, inserting middle custom character if enabled
    for (let i = 0; i < slots.length; i++) {
      if (locked[i]) {
        const word = options.includeCaps ? capitalize(slots[i]) : slots[i];
        savedWords.push(word);
      }

      if (i === 1 && options.customChar.middle && isValidCustomChar(options.customChar.middleValue)) {
        savedWords.push(options.customChar.middleValue.trim());
      }
    }

    // Add custom character at the end if enabled
    if (options.customChar.after && isValidCustomChar(options.customChar.afterValue)) {
      savedWords.push(options.customChar.afterValue.trim());
    }

    return savedWords.join("");
  }, [slots, locked, options]);

  // ----------------------------------------------------------
  // UI Handlers
  // ----------------------------------------------------------

  const handleViewSidebar = () => {setSidebarOpen(prev => !prev);}
  const handleShowCustomizationModal = () => setShowCustomizationModal(true);
  const handleCloseCustomizationModal = () => setShowCustomizationModal(false);

  // ----------------------------------------------------------
  // Slots / Locks
  // ----------------------------------------------------------

  // Toggle lock state for a slot
  function toggleLock(index) {
    setLocked((prev) => {
      const newLocked = [...prev];
      newLocked[index] = !newLocked[index];
      return newLocked;
    });
  }

  // Clear all slots and locks, and reset options
  function handleClear() {
    setSlots(["", "", "", ""]);
    setLocked([false, false, false, false]);

    setOptions(structuredClone(DEFAULT_OPTIONS));
  }

  // ----------------------------------------------------------
  // API Interaction
  // ----------------------------------------------------------

  // Generate new words from API, keeping locked ones
  async function generateWords() {
    const requestSlots = slots.map((word, i) => locked[i] ? word : null);

    // Send POST request to API with current slots
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ slots: requestSlots }),
    });

    // Handle response
    if (!response.ok) {
      console.error('Error:', response.statusText);
      return;
    }
    
    // Update slots with new words from API
    const data = await response.json();
    setSlots(data.words);
  }

  // ----------------------------------------------------------
  // Edit Modal Handlers
  // ----------------------------------------------------------

  // Open edit modal for a slot on right-click, pre-filling with current word
  function handleRightClick(e, index) {
    e.preventDefault();

    setEditIndex(index);
    setEditText(slots[index] || "");
    setShowEditModal(true);
  }

  // Save edited word to the slot and lock it
  function handleSaveEdit() {
    const word = editText.trim().toLowerCase();

    const newSlots = [...slots];
    newSlots[editIndex] = word;
    const newLocked = [...locked];
    newLocked[editIndex] = true;
    
    setSlots(newSlots);
    setLocked(newLocked);
    setShowEditModal(false);
    setEditIndex(null);
    setEditText("");

    if (!isValidEdit(editText)) return;
  }

  // ----------------------------------------------------------
  // Customization Modal Handlers
  // ----------------------------------------------------------

  // Update options for including capitalized words
  function setIncludeCaps(value) {
    setOptions(prev => ({ ...prev, includeCaps: value }));
  }

  // Toggle custom character options and clear corresponding value if disabled
  function togglePosition(group, key) {
    
    const valueKeyMap = {
      before: "beforeValue",
      middle: "middleValue",
      after: "afterValue"
    };

    setOptions(prev => {
      const wasChecked = prev[group][key];
      const nowChecked = !wasChecked;

      const nextGroup = {
        ...prev[group],
        [key]: nowChecked
      };

      if (!nowChecked) {
        const valueKey = valueKeyMap[key];
        nextGroup[valueKey] = "";
      }

      return {
        ...prev,
        [group]: nextGroup
      };
    });
  }

  // Revert all customization options to their default state
  function handleRevertOptions() {
    setOptions(structuredClone(DEFAULT_OPTIONS));
  }

  // Update custom character input values in state
  function setCustomInput(group, key, value) {
    setOptions(prev => ({
      ...prev,
      [group]: {
        ...prev[group],
        [key]: value
      }
    }));
  }

  // ----------------------------------------------------------
  // Render
  // ----------------------------------------------------------

  return (
    <div id='application' className={sidebarOpen ? 'sidebar-open' : ''}>
      <h1>A "Lit" Password Generator</h1>

      <aside id='instructions-sidebar' className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
          <h2>About</h2>
          <p>This is A "Lit" Password Generator, an alliterative password generator. 
            Lengthy passwords are more secure, but hard to remember. 
            Alliterations are a simple way to create memorable passwords while maintaining security.
          </p>
          
          <h2>Instructions</h2>
          <p>1. Click "Generate" to create a new password.</p>
          <p>2. Click any word to save it for the next generation.</p>
          <p>3. Right-click any word to edit it manually.</p>
          <p>4. Click "Customize" to add custom characters or capitalization.</p>
          <p>5. Click "Clear" to reset all words and locks.</p>
          <p>6. Saved words will appear in the password field and can be copied to clipboard.</p>
      </aside>

      <button className={`sidebar-toggle-button ${sidebarOpen ? 'open' : ''}`} onClick={handleViewSidebar} title={sidebarOpen ? "Hide Instructions" : "View Instructions"}>
        {sidebarOpen ? ">" : "<"}
      </button>

      <div className="word-container">
        {slots.map((word, i) => (
          <button className={locked[i] ? 'word-button locked' : 'word-button'}
            key={i}
            onClick={() => toggleLock(i)}
            disabled={!word} 
            title={locked[i] ? "Saved (click to unsave)" : "Click to save"}
            onContextMenu={(e) => handleRightClick(e, i)}
          >
            {word || "—"}
          </button>
        ))}
      </div>

      <div className='password-container'>
        <input className='password-text'
          value={password}
          readOnly
          placeholder="Saved words appear here…"
        />
        <button className='copy-button'
          onClick={() => navigator.clipboard.writeText(password)}
          disabled={!password}
          title="Copy to clipboard"
        >
          ⧉
        </button>
      </div>

      <div className='button-container'>
        <button className='generate-button' onClick={generateWords}>
          Generate
        </button>
        <button className='customize-button' onClick={handleShowCustomizationModal}>
          Customize
        </button>
        <button className='clear-button' onClick={handleClear}>
          Clear
        </button>
      </div>
      
      {/* Customization Modal */}
      <Modal show={showCustomizationModal} onHide={handleCloseCustomizationModal}>
          <Modal.Header closeButton>
            <Modal.Title>Customization</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form>

              {/* Capitalization */}
              <Form.Group className='mb-3'>
                <Form.Label>Include Capitalized Words</Form.Label>
                <div>
                  <Form.Check 
                    inline
                    type="radio" 
                    name='caps'
                    label="Yes" 
                    checked={options.includeCaps} 
                    onChange={() => setIncludeCaps(true)} />
                  <Form.Check
                    inline
                    type="radio"
                    name='caps'
                    label="No"
                    checked={!options.includeCaps}
                    onChange={() => setIncludeCaps(false)}/>
                </div>
              </Form.Group>

              {/* Custom Characters */}
              <Form.Group className='mb-3'>
                <Form.Label>Custom Characters:</Form.Label>
                <div>
                  {/* Before */}
                  <div className='d-flex align-items-center'>
                  <Form.Check
                    type="checkbox"
                    label="Before"
                    checked={options.customChar.before}
                    onChange={() => togglePosition('customChar', 'before')}
                    style={{width: "20%"}}/>

                  {/* Custom Character (Before) */}
                  <Form.Group className='mt-2'>
                    <Form.Control
                      type="text" 
                      value={options.customChar.beforeValue} 
                      onChange={(e) => setCustomInput('customChar', 'beforeValue', e.target.value)} 
                      placeholder=""
                      disabled={!options.customChar.before}
                      isInvalid={options.customChar.before && !isValidCustomChar(options.customChar.beforeValue)}
                      style={{maxWidth: "180px", visibility: options.customChar.before ? "visible" : "hidden"}}/>
                    <Form.Control.Feedback type="invalid">
                      Use numbers/symbols only (no letters or spaces).
                    </Form.Control.Feedback>
                  </Form.Group>
                </div>

                  <div className='d-flex align-items-center'>
                    {/* Middle */}
                    <Form.Check
                      type="checkbox"
                      label="Middle"
                      checked={options.customChar.middle}
                      onChange={() => togglePosition('customChar', 'middle')}
                      style={{width: "20%"}}/>

                    {/* Custom Character (Middle) */}
                    <Form.Group className='mt-2'>
                      <Form.Control
                        type="text" 
                        value={options.customChar.middleValue} 
                        onChange={(e) => setCustomInput('customChar', 'middleValue', e.target.value)} 
                        placeholder=""
                        disabled={!options.customChar.middle}
                        isInvalid={options.customChar.middle && !isValidCustomChar(options.customChar.middleValue)}
                        style={{maxWidth: "180px", visibility: options.customChar.middle ? "visible" : "hidden"}}/>
                      <Form.Control.Feedback type="invalid">
                        Use numbers/symbols only (no letters or spaces).
                      </Form.Control.Feedback>
                    </Form.Group>
                  </div>

                  <div className='d-flex align-items-center'>
                    {/* After */}
                    <Form.Check
                      type="checkbox"
                      label="After"
                      checked={options.customChar.after}
                      onChange={() => togglePosition('customChar', 'after')}
                      style={{width: "20%"}}/>

                    {/* Custom Character (After) */}
                    <Form.Group className='mt-2'>
                      <Form.Control 
                        type="text" 
                        value={options.customChar.afterValue} 
                        onChange={(e) => setCustomInput('customChar', 'afterValue', e.target.value)} 
                        placeholder=""
                        disabled={!options.customChar.after}
                        isInvalid={options.customChar.after && !isValidCustomChar(options.customChar.afterValue)}
                        style={{maxWidth: "180px", visibility: options.customChar.after ? "visible" : "hidden"}}/>
                      <Form.Control.Feedback type="invalid">
                        Use numbers/symbols only (no letters or spaces).
                      </Form.Control.Feedback>
                    </Form.Group>
                  </div>
                </div>
              </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant='warning' onClick={handleRevertOptions}>
            Revert
          </Button>
          <Button variant='secondary' onClick={handleCloseCustomizationModal} disabled={!isValidCustomChar(options.customChar.beforeValue) || !isValidCustomChar(options.customChar.middleValue) || !isValidCustomChar(options.customChar.afterValue)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>  

      {/* Edit Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Word Editor</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group>
              <Form.Control 
                type="text" 
                value={editText} 
                onChange={(e) => setEditText(e.target.value)} 
                placeholder="Type your word here"
                isInvalid={editText && !isValidEdit(editText)}
                autoFocus
              />
              <Form.Control.Feedback type="invalid">
                Use letters only (no numbers, symbols, or spaces).
              </Form.Control.Feedback>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant='primary' onClick={handleSaveEdit} disabled={!isValidEdit(editText)}>
            Save
          </Button>
          <Button variant='secondary' onClick={() => setShowEditModal(false)}>
            Cancel
          </Button>
        </Modal.Footer>
      </Modal>

    </div>
  );
}