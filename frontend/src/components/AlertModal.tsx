type AlertModalProps = {
  isOpen: boolean
  title: string
  message: string
  confirmLabel?: string
  onClose: () => void
}

const AlertModal = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Understood',
  onClose,
}: AlertModalProps) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/45 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl dark:bg-[#111827]">
        <h3 className="text-lg font-bold text-[#1f2937] dark:text-white">{title}</h3>
        <p className="mt-2 text-sm text-[#4b5563] dark:text-gray-300">{message}</p>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            onClick={onClose}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export default AlertModal
