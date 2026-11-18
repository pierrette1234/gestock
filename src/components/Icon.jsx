import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowDown,
  faArrowRightArrowLeft,
  faArrowUp,
  faBan,
  faBars,
  faBox,
  faChartColumn,
  faCheck,
  faClock,
  faClockRotateLeft,
  faClipboardList,
  faDownload,
  faEye,
  faFloppyDisk,
  faGaugeHigh,
  faGear,
  faLayerGroup,
  faPenToSquare,
  faPlus,
  faRotateLeft,
  faTruck,
  faTriangleExclamation,
  faWarehouse,
  faXmark,
  faBoxesStacked
} from '@fortawesome/free-solid-svg-icons'

const icones = {
  dashboard: faGaugeHigh,
  articles: faBox,
  categories: faLayerGroup,
  suppliers: faTruck,
  warehouse: faWarehouse,
  movements: faArrowRightArrowLeft,
  inventory: faClipboardList,
  history: faClockRotateLeft,
  reports: faChartColumn,
  settings: faGear,
  plus: faPlus,
  edit: faPenToSquare,
  view: faEye,
  disable: faBan,
  enable: faCheck,
  cancel: faXmark,
  save: faFloppyDisk,
  close: faXmark,
  reset: faRotateLeft,
  download: faDownload,
  alert: faTriangleExclamation,
  stock: faBoxesStacked,
  menu: faBars,
  clock: faClock,
  incoming: faArrowDown,
  outgoing: faArrowUp
}

export default function Icon({ name, className }) {
  return <FontAwesomeIcon icon={icones[name]} className={className} aria-hidden="true" />
}
