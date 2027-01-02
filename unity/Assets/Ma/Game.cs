using System.Runtime.InteropServices;using UnityEngine;
// Ca chạy xe ôm du lịch: đón khách, chở tới điểm hẹn trước khi hết giờ, đủ 5 chuyến là xong ca. Giao diện do trang web vẽ.
public class Game:MonoBehaviour{
  public TextAsset duLieu;public XeMay xe;public MayQuay quay;public GiaoThong giao;public GameObject[] khachDung,khachNgoi;public Transform cot;public Renderer cotVe;
  public const int CHUYEN=5;const float GIAY=.17f,TAM=5.5f;
  enum Pha{Cho,Don,Tra,Het}Pha pha;KhuPho k;int kh,den,truoc=-1,chuyen,va;float gio,dung,gui,tenT,ga,lai;bool nghi,tuDo,tuLai;int hat=7,goi;readonly System.Collections.Generic.List<Vector2> lo=new();int buocLo;System.Random rd=new(7);int tien,khachSo;string duongTen="",cu="";float gaW,laiW;
#if UNITY_WEBGL&&!UNITY_EDITOR
  [DllImport("__Internal")]static extern void GuiWeb(string s);
#else
  static void GuiWeb(string s){}
#endif
  [System.Serializable]struct TT{public string ev,ten,duong;public int pha,tien,chuyen,va,sao;public float x,y,h,v,gio,mx,my;public bool mot,tudo;public int goi,de;}
  void Start(){Application.targetFrameRate=-1;k=new KhuPho(duLieu.text);
    // chỗ khách đứng phải ở phía trước tường nhà, không thì không bao giờ trả khách được
    foreach(var d in k.diem)for(float f=1;f>.15f;f-=.05f){var a=new Vector2(d.x,d.y);var q=Vector2.Lerp(a,new(d.hx,d.hy),f);if(f>.2f&&(k.Vuong(q,.5f)||!k.Thong(a,q)))continue;d.hx=q.x;d.hy=q.y;break;}
    giao.Mo(k,Application.isMobilePlatform,hat);xe.khiVa=l=>{quay.Rung(l);if(pha==Pha.Don||pha==Pha.Tra){va++;if(!tuDo)gio=Mathf.Max(0,gio-2);}Gui("va");};
    foreach(var g in khachDung)g.SetActive(false);foreach(var g in khachNgoi)g.SetActive(false);cot.gameObject.SetActive(false);xe.Dat(DauXe,DauH);Gui("san");}
  static readonly Vector2 DauXe=new(904.5f,205);const float DauH=1.52f;
  // lệnh từ trang web: batdau | tudo | goc | nghi | tiep | nut:ga,lai,trượt
  public void Lenh(string s){
    if(s.StartsWith("nut:")){var a=s.Substring(4).Split(',');gaW=int.Parse(a[0]);laiW=int.Parse(a[1]);return;}
    if(s.StartsWith("muc:")){Muc(int.Parse(s.Substring(4)));return;}if(s=="rung:0"||s=="rung:1"){quay.rungDuoc=s[5]=='1';return;}if(s.StartsWith("dong:")){giao.DoDong=int.Parse(s.Substring(5));giao.Lai(hat,xe.p,20);return;}if(s=="tulai"){tuLai=!tuLai;lo.Clear();return;}
    if(s.StartsWith("batdau:")){hat=int.Parse(s.Substring(7));s="batdau";}else if(s=="batdau"||s=="tudo")hat=(int)(System.DateTime.Now.Ticks%100000);
    if(s=="goc"){quay.trong_=!quay.trong_;xe.nguoi.SetActive(!quay.trong_);Gui("goc");}
    else if(s=="nghi"){nghi=true;}else if(s=="tiep")nghi=false;
    else if(s=="batdau"||s=="tudo"){nghi=false;tuDo=s=="tudo";tien=chuyen=va=0;truoc=-1;xe.Dat(DauXe,DauH);xe.khoa=false;quay.VeXe();foreach(var g in khachNgoi)g.SetActive(false);gio=32;dung=0;lo.Clear();rd=new System.Random(hat);System.Array.Clear(lan,0,lan.Length);giao.Lai(hat,xe.p,25);KhachMoi();}}
  // ba mức đồ họa: 0 nhẹ (máy yếu), 1 vừa, 2 đẹp
  void Muc(int m){var rp=(UnityEngine.Rendering.Universal.UniversalRenderPipelineAsset)QualitySettings.renderPipeline;if(!rp)return;rp.shadowDistance=m==0?38:m==1?75:110;rp.shadowCascadeCount=m==0?1:m==1?2:3;rp.mainLightShadowmapResolution=m==0?1024:m==1?2048:4096;rp.msaaSampleCount=m==0?1:m==1?2:4;rp.renderScale=m==0?.7f:m==1?.88f:1;QualitySettings.lodBias=m==0?.55f:m==1?.85f:1.2f;quay.cam.farClipPlane=m==0?420:m==1?650:900;}
  int Nn(int n)=>rd.Next(n);
  // chọn điểm hẹn: trong các điểm hợp lệ thì ưu tiên nơi ít tới nhất, để một ca không lặp đi lặp lại một cặp điểm
  readonly int[] lan=new int[64];int Chon(System.Predicate<int> duoc){int it=int.MaxValue,c=0,r=-1;for(int i=0;i<k.diem.Length;i++){if(!duoc(i)||lan[i]>it)continue;if(lan[i]<it){it=lan[i];c=0;}if(Nn(++c)==0)r=i;}if(r<0)r=Nn(k.diem.Length);lan[r]++;return r;}
  // lái thử tự động để kiểm tra đủ ca và đo tốc độ trên cùng một tuyến
  void TuLai(Vector2 dich){if(lo.Count==0||(lo[^1]-dich).magnitude>25||tenT<0&&false){lo.Clear();k.Tuyen(xe.p,dich,lo);buocLo=0;}
    while(buocLo<lo.Count-1&&(lo[buocLo]-xe.p).magnitude<4.5f+Mathf.Abs(xe.v)*.25f)buocLo++;int g=Mathf.Min(lo.Count-1,buocLo);Vector2 t=lo[g],f=g>0?(lo[g]-lo[g-1]).normalized:Vector2.zero;if(g<lo.Count-1)t+=new Vector2(f.y,-f.x)*1.1f;
    Vector2 d=t-xe.p;float l=Mathf.DeltaAngle(xe.h*Mathf.Rad2Deg,Mathf.Atan2(d.y,d.x)*Mathf.Rad2Deg),xa=(dich-xe.p).magnitude;xe.lai=Mathf.Clamp(-l/22,-1,1);float muon=Mathf.Lerp(8.5f,2.2f,Mathf.Abs(l)/50);int s=Mathf.Min(lo.Count-1,g+3);if(s>g){var b=lo[s]-lo[g];if(b.sqrMagnitude>.1f&&f.sqrMagnitude>.1f)muon=Mathf.Min(muon,Mathf.Lerp(8.5f,3.2f,Vector2.Angle(f,b)/50));}
    if(xa<4)muon=0;ket=Mathf.Abs(xe.v)<.3f&&muon>1?ket+Time.deltaTime:Mathf.Max(0,ket-Time.deltaTime*3);if(ket>2.5f){lui=1.3f;ket=0;}if((lui-=Time.deltaTime)>0){xe.ga=-1;xe.lai=-xe.lai;if(lui<.1f)lo.Clear();return;}xe.ga=muon==0?(xe.v>.3f?-1:0):Mathf.Clamp((muon-xe.v)*.8f,-1,1);}
  float ket,lui;
  void KhachMoi(){kh=Chon(i=>i!=truoc&&Kc(i)>=60&&(chuyen>0||Kc(i)<=150));foreach(var g in khachDung)g.SetActive(false);khachSo=Nn(khachDung.Length);var d=k.diem[kh];var q=khachDung[khachSo];q.SetActive(true);Vector2 h=new(d.hx,d.hy),m=new Vector2(d.x,d.y)-h;q.transform.SetPositionAndRotation(KhuPho.U(h,KhuPho.Cao(h.x,h.y)+.04f),KhuPho.Q(Mathf.Atan2(m.y,m.x)));gio+=Kc(kh)*GIAY;pha=Pha.Don;Cot(d,new Color(1,.72f,.15f));Gui("moi");}
  // quãng đường thật theo mạng đường (kể cả vòng qua Cầu Quay), tính lại khi xe đã đi khỏi chỗ cũ
  readonly float[] kc=new float[64];Vector2 kcP=new(1e6f,0);float Kc(int i){if((kcP-xe.p).sqrMagnitude>1){kcP=xe.p;for(int j=0;j<k.diem.Length;j++)kc[j]=k.Tuyen(xe.p,new(k.diem[j].hx,k.diem[j].hy));}return kc[i];}
  void Cot(Diem d,Color c){cot.gameObject.SetActive(true);cot.position=new Vector3(d.x,KhuPho.Cao(d.x,d.y)+.05f,d.y);cotVe.material.SetColor("_Mau",c);}
  void Update(){float dt=Mathf.Min(Time.deltaTime,.05f);if(nghi){gui=0;return;}
    bool choi=pha==Pha.Don||pha==Pha.Tra;
    if(choi){float g=(Input.GetKey(KeyCode.W)||Input.GetKey(KeyCode.UpArrow)?1:0)-(Input.GetKey(KeyCode.S)||Input.GetKey(KeyCode.DownArrow)?1:0)+gaW,l=(Input.GetKey(KeyCode.D)||Input.GetKey(KeyCode.RightArrow)?1:0)-(Input.GetKey(KeyCode.A)||Input.GetKey(KeyCode.LeftArrow)?1:0)+laiW;
      xe.ga=Mathf.Clamp(g,-1,1);lai=Mathf.MoveTowards(lai,Mathf.Clamp(l,-1,1),(Mathf.Abs(l)>.1f?4:8)*dt);xe.lai=lai;if(Input.GetKey(KeyCode.Space))xe.ga=xe.v>.2f?-1:0;
      // gần điểm hẹn: tự chậm lại; thả ga là xe tự dừng hẳn để khách lên xuống
      var c=k.diem[pha==Pha.Don?kh:den];Vector2 tam=new(c.x,c.y),cho=new(c.hx,c.hy);float xa=Mathf.Min((tam-xe.p).magnitude,(cho-xe.p).magnitude);if(tuLai)TuLai(tam);
      xe.toiDa=Mathf.Clamp(3+(xa-TAM)*.6f,3,XeMay.MAX);goi=0;if(xa<TAM){bool thong=k.Thong(xe.p,Vector2.Lerp(tam,cho,.75f));if(!thong)goi=3;else{goi=Mathf.Abs(xe.v)<.5f?2:1;if(xe.ga<=0&&xe.v>0)xe.ga=Mathf.Min(xe.ga,-.45f);if(xe.ga<0&&xe.v<.35f&&!tuLai&&g>=-.1f){xe.ga=0;xe.v=Mathf.MoveTowards(xe.v,0,3*dt);}}}
      if(Input.GetKeyDown(KeyCode.C))Lenh("goc");xe.Buoc(k,dt);}
    else{xe.ga=xe.lai=0;if(pha==Pha.Het){xe.khoa=true;xe.Buoc(k,dt);}}
    giao.Buoc(xe,dt,choi);
    if(choi){dung=goi==2?dung+dt:0;
      if(dung>.6f){dung=0;if(pha==Pha.Don)Don();else Tra();}
      if(!tuDo&&pha!=Pha.Het&&(gio-=dt)<=0){gio=0;Het(false);}}
    if((tenT-=dt)<0){tenT=.4f;duongTen=k.Ten(xe.p);}if((gui-=dt)<0){gui=.1f;Gui("");}}
  void LateUpdate(){if(nghi)return;float dt=Mathf.Min(Time.deltaTime,.05f);if(pha==Pha.Cho)quay.Luon(dt);else quay.Theo(k,dt);}
  void Don(){khachDung[khachSo].SetActive(false);khachNgoi[khachSo].SetActive(true);truoc=kh;den=Chon(i=>i!=kh&&Kc(i)>=130);gio+=10+Kc(den)*GIAY;pha=Pha.Tra;Cot(k.diem[den],new Color(.25f,.85f,1));Gui("don");}
  void Tra(){khachNgoi[khachSo].SetActive(false);var a=k.diem[kh];var b=k.diem[den];tien+=Mathf.RoundToInt(10+(new Vector2(a.x-b.x,a.y-b.y)).magnitude*.1f)*1000;chuyen++;truoc=den;Gui("tra");if(!tuDo&&chuyen>=CHUYEN)Het(true);else{gio+=6;KhachMoi();}}
  void Het(bool xong){pha=Pha.Het;cot.gameObject.SetActive(false);foreach(var g in khachDung)g.SetActive(false);Gui(xong?"thang":"thua");}
  void Gui(string ev){var d=pha==Pha.Tra?k.diem[den]:pha==Pha.Don?k.diem[kh]:null;
    var s=JsonUtility.ToJson(new TT{ev=ev,ten=d?.ten??"",duong=duongTen,pha=(int)pha,tien=tien,chuyen=chuyen,va=va,sao=va<=2?3:va<=6?2:1,x=xe.p.x,y=xe.p.y,h=xe.h,v=Mathf.Abs(xe.v)*3.6f,gio=gio,mx=d?.x??0,my=d?.y??0,mot=quay.trong_,tudo=tuDo,goi=pha==Pha.Don||pha==Pha.Tra?goi:0,de=ev=="kt"?giao.DeNhau():0});if(s!=cu||ev!="")GuiWeb(cu=s);}
}
