import CV from '../../cv/page'
import { Waterfront } from '../Lakeshore'

export default function LakeshoreCV() {
  return (
    <div className="lakeInner lakeCV">
      <div className="cvHeading">
        <small>Curriculum vitae</small>
        <p className="pageTitle">
          Stephen <em>Joly</em>
        </p>
        <Waterfront />
      </div>
      <CV />
    </div>
  )
}
