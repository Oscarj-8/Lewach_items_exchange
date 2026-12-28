// The "Upload item" button and the window it opens
import { useState } from "react";
import UploadModal from "./UploadModal";
import ItemForm from "../Items/ItemForm";

// onSaved lets the page know a new item was added
function Upload({ onSaved }) {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  return (
    <div>
      <button id="upload-button" onClick={() => setIsOpen(true)}>
        <span>Upload item</span>
      </button>
      <UploadModal isOpen={isOpen} onRequestClose={close}>
        <ItemForm onCancel={close} onSaved={() => { close(); onSaved?.(); }} />
      </UploadModal>
    </div>
  );
}

export default Upload;
