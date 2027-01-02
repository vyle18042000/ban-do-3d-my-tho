using UnityEngine;
// Xe của người chơi: lái đơn giản: tự giảm tốc khi cua, tự giữ thẳng theo đường, chạm tường thì lướt dọc tường, chỉ nghiêng nhẹ khi đang chạy.
public class XeMay:MonoBehaviour{
  public Transform than,vo;public GameObject nguoi;public Banh banh;
  [HideInInspector]public Vector2 p;[HideInInspector]public float h,v,z;[HideInInspector]public float ga,lai;[HideInInspector]public bool khoa;[HideInInspector]public float toiDa=MAX;public const float MAX=12.5f;
  public float vuaVa;public System.Action<float> khiVa;float nghieng,chuc,quay,vTruoc,nhun,vNhun,chui,zTruoc,gocLai;
  public void Dat(Vector2 q,float g){p=q;h=g;v=0;quay=nghieng=0;toiDa=MAX;z=zTruoc=KhuPho.Cao(p.x,p.y);vTruoc=nhun=vNhun=chui=0;Ve(1,.02f);}
  public void Buoc(KhuPho k,float dt){
    float g=khoa?0:ga;if(khoa)v=Mathf.MoveTowards(v,0,14*dt);
    if(g>0)v+=(v<0?13:7*(1-Mathf.Clamp01(v/(MAX+1))))*g*dt;else if(g<0)v+=(v>0?-13:-4)*-g*dt;else v=Mathf.MoveTowards(v,0,3*dt);
    float cua=Mathf.Min(toiDa,Mathf.Lerp(MAX,7,Mathf.Abs(lai)));if(v>cua)v=Mathf.MoveTowards(v,cua,9*dt);v=Mathf.Clamp(v,-3,MAX);
    float n=-lai*Mathf.Clamp(v/3.2f,-1,1)*(2.1f/(1+Mathf.Abs(v)/9));
    if(Mathf.Abs(lai)<.1f&&v>2&&k.Huong(p,h,out float lx))n=Mathf.Clamp(lx*2.2f,-.7f,.7f);quay=Mathf.Lerp(quay,n,1-Mathf.Exp(-9*dt));h+=quay*dt;
    Vector2 d=new(Mathf.Cos(h),Mathf.Sin(h));int m=Mathf.CeilToInt(Mathf.Abs(v)*dt/.25f);vuaVa-=dt;
    for(int i=0;i<m;i++){Vector2 q=p+d*(v*dt/m);float cz=KhuPho.Cao(q.x,q.y);Vector2 o=Vector2.zero;
      if(Mathf.Abs(cz-z)>.45f){o=-d;v*=-.2f;Cham(.6f);break;}
      o=k.Day(ref q,.5f);p=q;z=KhuPho.Cao(p.x,p.y);
      if(o!=Vector2.zero){float c=Mathf.Max(0,-Vector2.Dot(o,d*Mathf.Sign(v)));if(c>.05f&&c<=.8f&&v>0){Vector2 t=new(-o.y,o.x);if(Vector2.Dot(t,d)<0)t=-t;h+=Mathf.Clamp(Mathf.DeltaAngle(h*Mathf.Rad2Deg,Mathf.Atan2(t.y,t.x)*Mathf.Rad2Deg)*Mathf.Deg2Rad,-3*dt,3*dt);}if(c>.25f){if(Mathf.Abs(v)*c>6)Cham(Mathf.Abs(v)*c/16);v*=c>.8f?0:1-c*.12f;}}}
    Ve(1-Mathf.Exp(-12*dt),dt);}
  public void Day(Vector2 huong,float luc){v*=-.25f;p+=huong*.35f;Cham(luc);}
  void Cham(float l){if(vuaVa>0)return;vuaVa=.7f;khiVa?.Invoke(Mathf.Clamp01(l));}
  // phần nhìn: nghiêng theo gia tốc ngang (có trần), phuộc nhún theo mặt đường và phanh, bánh quay theo quãng đường. Không đụng tới va chạm.
  void Ve(float a,float dt){Vector2 f=new(Mathf.Cos(h),Mathf.Sin(h));float zf=KhuPho.Cao(p.x+f.x*.6f,p.y+f.y*.6f),zb=KhuPho.Cao(p.x-f.x*.6f,p.y-f.y*.6f);float dz=Mathf.Abs(zf-zb)>.6f?0:Mathf.Atan2(zf-zb,1.2f);chuc=Mathf.Lerp(chuc,dz*Mathf.Rad2Deg,a);
    float that=Mathf.Atan(v*quay/9.81f)*Mathf.Rad2Deg;nghieng=Mathf.Lerp(nghieng,8*(float)System.Math.Tanh(that/14),a*.6f);
    float gt=Mathf.Clamp((v-vTruoc)/dt,-12,8);vTruoc=v;chui=Mathf.Lerp(chui,Mathf.Clamp(gt*.22f,-2.2f,1.2f),1-Mathf.Exp(-7*dt));
    float nhay=Mathf.Clamp(z-zTruoc,-.1f,.1f);zTruoc=z;nhun-=nhay;int n=Mathf.Clamp(Mathf.CeilToInt(dt/.008f),1,8);for(int i=0;i<n;i++){vNhun+=(-320*nhun-22*vNhun)*dt/n;nhun+=vNhun*dt/n;}nhun=Mathf.Clamp(nhun,-.05f,.05f);
    gocLai=Mathf.Lerp(gocLai,-lai*Mathf.Lerp(22,5,Mathf.Abs(v)/MAX),1-Mathf.Exp(-10*dt));
    transform.SetPositionAndRotation(KhuPho.U(p,z+.05f),KhuPho.Q(h));than.localRotation=Quaternion.Euler(-nghieng,0,chuc);if(vo){vo.localPosition=new(0,nhun,0);vo.localRotation=Quaternion.Euler(0,0,chui);}if(banh)banh.Buoc(v,gocLai,dt);}
}
