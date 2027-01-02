using System.Collections.Generic;using UnityEngine;
// Dòng xe và người đi bộ chạy theo mạng đường thật: đi bên phải, giữ khoảng cách, chậm lại trước ngã tư, mỗi ngã tư chỉ một xe băng qua,
// người đi bộ đi trên lề và chỉ sang đường ở gần vạch đầu ngã tư, khi đủ khoảng trống. Cùng một hạt giống thì cho cùng một kịch bản.
public class GiaoThong:MonoBehaviour{
  public GameObject[] mauXe,mauOto;public Transform[] nguoiBo;public Mesh[] buoc;public int moiNguoi=8;
  class X{public Transform t;public Duong d;public int e,chieu,mau,nut=-1;public float s,v,vm,r,h,dai,rong,pha,cho,ben=1,muonBen=1,hen;public Vector2 p;public bool oto,bo;public MeshFilter m;public Banh bx;}
  readonly List<X> ds=new();KhuPho k;readonly Dictionary<int,(X x,float t)> giu=new();System.Random rd=new(1);float T;
  float R()=>(float)rd.NextDouble();int R(int n)=>rd.Next(n);
  public float DoDong=1; // 0 vắng, 1 thường, 2 đông
  public void Mo(KhuPho kp,bool yeu,int hat){k=kp;rd=new System.Random(hat);int soXe=yeu?8:20,soOto=yeu?3:9;
    for(int i=0;i<soXe+soOto;i++){bool o=i>=soXe;var l=o?mauOto:mauXe;int j=(o?i-soXe:i)%l.Length;var g=Instantiate(l[j],transform);float d=1,w=.5f;if(o){var b=l[j].GetComponent<BoxCollider>().size;d=b.x/2;w=b.z/2;Destroy(g.GetComponent<BoxCollider>());}
      ds.Add(new X{t=g.transform,bx=g.GetComponent<Banh>(),oto=o,r=w,dai=d,rong=d>3.4f?9:d>2.9f?7.5f:0,vm=(d>3.4f?5.5f:o?6.8f:7.2f)+R()*2.3f});}
    int nb=yeu?Mathf.Min(6,nguoiBo.Length):nguoiBo.Length;for(int i=0;i<nguoiBo.Length;i++){if(i>=nb){nguoiBo[i].gameObject.SetActive(false);continue;}ds.Add(new X{t=nguoiBo[i],bo=true,r=.3f,dai=.3f,vm=1.05f+R()*.35f,m=nguoiBo[i].GetComponent<MeshFilter>(),mau=i%(buoc.Length/moiNguoi)});}
    Lai(hat,new Vector2(900,200),20);}
  public void Lai(int hat,Vector2 gan,float min){rd=new System.Random(hat);giu.Clear();int n=0;foreach(var x in ds){x.d=null;x.nut=-1;x.cho=0;}foreach(var x in ds){bool co=x.bo||DoDong>=1||DoDong>0&&n%2==0;n++;x.t.gameObject.SetActive(co);if(co)Moi(x,gan,min);}}
  bool Di(Duong d,int chieu)=>(d.f&(chieu>0?8:16))!=0||(d.f&24)==0;
  bool Hop(X x,Duong d)=>d.c<=(x.bo?5:x.oto?6:7)&&d.w>=x.rong&&(!x.oto||d.w>=5.5f);
  void Tha(X x){if(x.nut>=0&&giu.TryGetValue(x.nut,out var g)&&g.x==x)giu.Remove(x.nut);x.nut=-1;}
  void Moi(X x,Vector2 gan,float min){Tha(x);float xa=DoDong>1?130:210;for(int n=0;n<90;n++){int e=R(k.duong.Length);var d=k.duong[e];if(d.dai<8+x.dai*2||!Hop(x,d)||x.bo&&d.t=="Cầu Quay")continue;float s=x.dai+R()*(d.dai-2*x.dai);var p=KhuPho.Tai(d,s,out _);float q=(p-gan).magnitude;if(q<min||q>xa||!k.Trong(p,-40))continue;x.e=e;x.d=d;x.s=s;x.chieu=R()<.5f?1:-1;if(!x.bo&&!Di(d,x.chieu))x.chieu=-x.chieu;x.v=x.vm*.6f;x.ben=x.muonBen=x.bo&&R()<.5f?-1:1;x.hen=4+R()*25;x.p=Dich(x,out x.h);bool vuong=x.bo&&k.Vuong(x.p,.3f);foreach(var y in ds)if(y!=x&&y.d!=null&&(y.p-x.p).magnitude<x.dai+y.dai+2.5f)vuong=true;if(!vuong){x.t.position=KhuPho.U(x.p,KhuPho.Cao(x.p.x,x.p.y)+.04f);return;}}x.d=null;}
  Vector2 Dich(X x,out float h){var p=KhuPho.Tai(x.d,Mathf.Clamp(x.s,0,x.d.dai),out var g);g*=x.chieu;h=Mathf.Atan2(g.y,g.x);float w=x.d.w,o=x.bo?(w/2+1.2f)*x.ben:w<5?w*.2f:x.oto?w*.25f:w*.31f;return p+new Vector2(g.y,-g.x)*o;}
  void Re(X x){int n=x.chieu>0?x.d.b:x.d.a;if(x.bo){x.chieu=-x.chieu;x.ben=-x.ben;x.muonBen=x.ben;return;}
    int chon=-1,ch=1,dem=0;foreach(int e in k.nut[n]){if(e==x.e)continue;var d=k.duong[e];if(!Hop(x,d))continue;int c=d.a==n?1:-1;if(!Di(d,c))continue;int w=d.c<5?4:1;dem+=w;if(R(dem)<w){chon=e;ch=c;}}
    if(chon<0){Tha(x);x.d=null;return;}x.e=chon;x.d=k.duong[chon];x.chieu=ch;x.s=ch>0?0:x.d.dai;}
  int Bac(int n){int c=0;foreach(int e in k.nut[n])if(k.duong[e].c<=7)c++;return c;}
  /// Trống xe trong tầm người đi bộ cần để băng qua không
  bool Trong(X x,XeMay me){float can=x.d.w/1.25f+1;foreach(var y in ds){if(y.bo||y.d==null)continue;Vector2 d=x.p-y.p;float q=d.magnitude;if(q<4+y.dai||Vector2.Dot(d,new(Mathf.Cos(y.h),Mathf.Sin(y.h)))>0&&q<y.v*can+6+y.dai)return false;}{Vector2 d=x.p-me.p;float q=d.magnitude;if(q<5||Vector2.Dot(d,new(Mathf.Cos(me.h),Mathf.Sin(me.h)))>0&&q<Mathf.Max(4,Mathf.Abs(me.v))*can+6)return false;}return true;}
  public void Buoc(XeMay me,float dt,bool choi){T+=dt;
    foreach(var x in ds){if(!x.t.gameObject.activeSelf)continue;
      if(x.d==null||(x.p-me.p).sqrMagnitude>240*240){Moi(x,me.p,choi?70:25);if(x.d==null)continue;}
      float muon=x.vm;Vector2 f=new(Mathf.Cos(x.h),Mathf.Sin(x.h));bool sang=false;
      if(x.bo){x.hen-=dt;sang=Mathf.Abs(x.ben-x.muonBen)>.01f;if(!sang&&x.hen<0){float dau=Mathf.Min(x.s,x.d.dai-x.s);bool vach=x.d.c>=5||dau>3&&dau<11;if(x.d.c>=7||!vach)x.hen=.4f;else if(Trong(x,me)){x.muonBen=-x.muonBen;x.hen=20+R()*35;sang=true;}else{x.hen=.5f;muon=0;}}
        if(sang){float db=1.25f*dt/(x.d.w/2+1.2f);x.ben=Mathf.MoveTowards(x.ben,x.muonBen,db);muon=.25f;}}
      else{
        int n=x.chieu>0?x.d.b:x.d.a;float con=x.chieu>0?x.d.dai-x.s:x.s;
        if(x.nut>=0&&x.nut!=n){float qua=x.chieu>0?x.s:x.d.dai-x.s;if(qua>x.dai+3.5f)Tha(x);}
        if(con<16+x.dai&&Bac(n)>2){muon=Mathf.Min(muon,3.4f+Mathf.Max(0,con-x.dai)*.32f);
          if(con<9+x.dai&&x.nut!=n){if(giu.TryGetValue(n,out var g)&&g.x!=x&&g.x.d!=null&&T-g.t<9)muon=Mathf.Min(muon,Mathf.Max(0,(con-x.dai-3.6f)*.9f));else{Tha(x);giu[n]=(x,T);x.nut=n;}}}
        foreach(var y in ds)if(y!=x&&y.d!=null&&y.t.gameObject.activeSelf)muon=Mathf.Min(muon,Truoc(x,f,y.p,y.r,y.dai,y.v,y.h));if(choi)muon=Mathf.Min(muon,Truoc(x,f,me.p,.4f,1,me.v,me.h));
        if(x.v<.4f){x.cho+=dt;if(x.cho>12&&(x.p-me.p).sqrMagnitude>(x.cho>25?144:900)){x.cho=0;Moi(x,me.p,70);continue;}}else x.cho=Mathf.Max(0,x.cho-3*dt);}
      x.v=Mathf.MoveTowards(x.v,muon,(muon<x.v?8:2.4f)*dt);x.s+=x.v*x.chieu*dt;if(x.s<0||x.s>x.d.dai){Re(x);if(x.d==null)continue;}
      var q=Dich(x,out float hh);float lech=(q-x.p).magnitude;x.p=Vector2.MoveTowards(x.p,q,((sang?1.5f:0)+x.v*1.35f+.05f)*dt+(lech>4?lech*dt*Mathf.Min(1,x.v):0));
      if(sang){Vector2 g=new(Mathf.Sin(hh),-Mathf.Cos(hh));g*=Mathf.Sign(x.muonBen-x.ben+1e-5f*x.muonBen);hh=Mathf.Atan2(g.y,g.x);}
      float dh=Mathf.DeltaAngle(x.h*57.29578f,hh*57.29578f);x.h+=dh/57.29578f*(1-Mathf.Exp(-(x.bo?7:Mathf.Min(5,x.v*1.6f))*dt));
      float cao=KhuPho.Cao(x.p.x,x.p.y),doc=x.bo?0:Mathf.Atan2(KhuPho.Cao(x.p.x+f.x*x.dai*.6f,x.p.y+f.y*x.dai*.6f)-KhuPho.Cao(x.p.x-f.x*x.dai*.6f,x.p.y-f.y*x.dai*.6f),x.dai*1.2f)*57.29578f;if(Mathf.Abs(doc)>14)doc=0;
      x.t.SetPositionAndRotation(KhuPho.U(x.p,cao+.04f),KhuPho.Q(x.h)*Quaternion.Euler(x.oto||x.bo?0:-Mathf.Clamp(dh*x.v*.03f,-7,7),0,doc));if(x.bx)x.bx.Buoc(x.v,Mathf.Clamp(dh*.8f,-24,24),dt);
      if(x.bo){x.pha+=(sang?1.25f:x.v)*dt/1.35f;x.m.sharedMesh=buoc[x.mau*moiNguoi+(int)(Mathf.Repeat(x.pha,1)*moiNguoi)%moiNguoi];}
      // va chạm với xe người chơi: thân ô tô là hộp bo tròn theo đúng chiều dài
      if(choi&&Mathf.Abs(cao-me.z)<1.5f){f=new(Mathf.Cos(x.h),Mathf.Sin(x.h));float L=Mathf.Max(0,x.dai-x.r);Vector2 c=x.p+f*Mathf.Clamp(Vector2.Dot(me.p-x.p,f),-L,L),n=me.p-c;float d=n.magnitude;if(d<x.r+.42f&&d>.01f){n/=d;me.p=c+n*(x.r+.43f);float vao=-Vector2.Dot(n,new Vector2(Mathf.Cos(me.h),Mathf.Sin(me.h))*me.v)+Vector2.Dot(n,f)*x.v;if(vao>2.2f)me.Day(n,vao/10);else me.v*=.6f;if(Vector2.Dot(n,f)>.6f)x.v*=.3f;}}}}
  static float Truoc(X x,Vector2 f,Vector2 p,float r,float dai,float v,float h){Vector2 d=p-x.p;float t=Vector2.Dot(d,f);if(t<0||t>26)return 99;float c=Mathf.Cos(h-x.h),s=Mathf.Abs(Mathf.Sin(h-x.h)),doc=Mathf.Abs(c)*dai+s*r,ngang=Mathf.Abs(c)*r+s*dai,n=Mathf.Abs(d.x*f.y-d.y*f.x);if(n>x.r+ngang+.2f)return 99;
    if(t<x.dai&&n>x.r+.2f)return 99; // đang ở bên hông, không nằm trên lối đi: cứ chạy tiếp, xe kia mới là bên phải chờ
    if(c<-.5f&&n>x.r*.5f)return 99; // xe ngược chiều lệch hẳn sang bên: không phải xe phía trước
    return Mathf.Max(0,(t-x.dai-doc-1.1f)*.9f+Mathf.Max(0,v*c)*.75f);}
  /// kiểm tra: số cặp xe đang đè lên nhau và số xe lấn khối nhà
  public int DeNhau(){int c=0;for(int i=0;i<ds.Count;i++)for(int j=i+1;j<ds.Count;j++){var a=ds[i];var b=ds[j];if(a.bo||b.bo||a.d==null||b.d==null||!a.t.gameObject.activeSelf||!b.t.gameObject.activeSelf)continue;Vector2 fa=new(Mathf.Cos(a.h),Mathf.Sin(a.h)),fb=new(Mathf.Cos(b.h),Mathf.Sin(b.h));float La=Mathf.Max(0,a.dai-a.r),Lb=Mathf.Max(0,b.dai-b.r),m=99;for(int u=-2;u<=2;u++)for(int w=-2;w<=2;w++)m=Mathf.Min(m,(a.p+fa*(La*u/2)-b.p-fb*(Lb*w/2)).magnitude);if(m<(a.r+b.r)*.9f)c++;}return c;}
}
