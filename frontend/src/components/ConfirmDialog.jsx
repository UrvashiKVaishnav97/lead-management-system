import Modal from './Modal'

export default function ConfirmDialog({ title, message, confirmText, onConfirm, onCancel }) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p>{message}</p>
      <button className="btn btn-danger me-2" onClick={onConfirm}>{confirmText}</button>
      <button className="btn btn-outline-secondary" onClick={onCancel}>Cancel</button>
    </Modal>
  )
}
