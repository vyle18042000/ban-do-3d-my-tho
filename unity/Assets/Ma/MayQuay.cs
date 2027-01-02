using UnityEngine;
public class MayQuay:MonoBehaviour{
  public XeMay xe;public Camera cam;public bool trong_,rungDuoc=true;float h,xa=6,rung,bay;Vector3 nhin;Vector2 ne;
  public void Rung(float a){if(rungDuoc)rung=Mathf.Max(rung,a);}
  public void VeXe(){h=xe.h;nhin=xe.transform.position;}
  // trước khi chơi: lượn quanh chợ
  public void Luon(float dt){bay+=dt*.045f;Vector3 t=new(885,6,215);float a=bay-.5f;Vector3 p=t+new Vector3(Mathf.Cos(a)*72,34+Mathf.Sin(a*.7f)*5,Mathf.Sin(a)*72);transform.SetPositionAndRotation(p,Quaternion.LookRotation(t-p));cam.fieldOfView=46;}
  public void Theo(KhuPho k,float dt){
    rung=Mathf.MoveTowards(rung,0,dt*1.8f);Vector3 r=Random.insideUnitSphere*rung*.22f;
    if(trong_){float g=xe.h;transform.SetPositionAndRotation(xe.than.TransformPoint(new Vector3(-.02f,1.62f,0))+r*.5f,KhuPho.Q(g)*Quaternion.Euler(0,90,0)*Quaternion.Euler(5,0,xe.than.localEulerAngles.x>180?(360-xe.than.localEulerAngles.x)*.35f:-xe.than.localEulerAngles.x*.35f));cam.fieldOfView=Doc()?78:66;cam.nearClipPlane=.12f;return;}
    cam.nearClipPlane=.25f;h+=Mathf.DeltaAngle(h*Mathf.Rad2Deg,xe.h*Mathf.Rad2Deg)*Mathf.Deg2Rad*(1-Mathf.Exp(-5.5f*dt));
    Vector2 d=new(Mathf.Cos(h),Mathf.Sin(h));float muon=(Doc()?6.6f:5.2f)+Mathf.Abs(xe.v)*.07f,co=Mathf.Max(1.6f,k.Thoang(xe.p,xe.p-d*(muon+.5f))-.5f);muon=Mathf.Min(muon,co);xa=muon<xa?Mathf.Lerp(xa,muon,1-Mathf.Exp(-16*dt)):Mathf.Lerp(xa,muon,1-Mathf.Exp(-2.5f*dt));
    // lách máy quay khỏi cột điện, gốc cây, góc tường ở sát ống kính
    Vector2 q=xe.p-d*xa,q2=q;k.Day(ref q2,1.15f);ne=Vector2.Lerp(ne,Vector2.ClampMagnitude(q2-q,1.8f),1-Mathf.Exp(-9*dt));q+=ne;float z=Mathf.Max(xe.z,KhuPho.Cao(q.x,q.y))+2.25f+(6-Mathf.Min(6,xa))*.16f;Vector3 P=KhuPho.U(q,z);nhin=Vector3.Lerp(nhin,KhuPho.U(xe.p+d*2.5f,xe.z+1.25f),1-Mathf.Exp(-14*dt));
    transform.position=new Vector3(P.x,Mathf.Lerp(transform.position.y,P.y,1-Mathf.Exp(-9*dt)),P.z)+r;transform.rotation=Quaternion.LookRotation(nhin-transform.position);cam.fieldOfView=Mathf.Lerp(cam.fieldOfView,(Doc()?66:58)+xe.v*.5f,1-Mathf.Exp(-4*dt));}
  static bool Doc()=>Screen.height>Screen.width;
}
