import { Activity } from '../Activity'
import { getActivity } from '../activity-data'

export const metadata = { title: 'Lately · Stephen Joly' }

export default function Lately() {
  return <Activity data={getActivity()} />
}
