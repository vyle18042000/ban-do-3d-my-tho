using System;using System.Collections.Generic;using UnityEngine;
// Dữ liệu khu phố: va chạm 2D, mạng đường, điểm đón trả. Mọi vị trí tính theo mét của bản đồ (x đông, y bắc).
[Serializable]public class Diem{public string ten;public float x,y,hx,hy;}
[Serializable]public class Duong{public int a,b,c,f;public float w;public string t;public float[] p;[NonSerialized]public float[] s;[NonSerialized]public float dai;}
[Serializable]class Tep{public string he;public float[] va,than,choi;public Diem[] diem;public Duong[] duong;}
public class KhuPho{
  public readonly Diem[] diem;public readonly Duong[] duong;public readonly float[] choi;
  public readonly Dictionary<int,List<int>> nut=new();
  readonly float[] va,than;readonly Dictionary<int,List<int>> luoi=new(),luoiThan=new();const float O=12;
  static int K(int i,int j)=>i*10007+j;
  public KhuPho(string json){
    var t=JsonUtility.FromJson<Tep>(json);va=t.va;than=t.than;diem=t.diem;duong=t.duong;choi=t.choi;he=Convert.FromBase64String(t.he);hx=(int)choi[0];hy=(int)choi[2];hw=(int)(choi[1]-choi[0])*2;hh=(int)(choi[3]-choi[2])*2;
    for(int i=0;i<va.Length;i+=5){int x0=F(Mathf.Min(va[i],va[i+2])-1),x1=F(Mathf.Max(va[i],va[i+2])+1),y0=F(Mathf.Min(va[i+1],va[i+3])-1),y1=F(Mathf.Max(va[i+1],va[i+3])+1);for(int a=x0;a<=x1;a++)for(int b=y0;b<=y1;b++)Them(luoi,K(a,b),i);}
    for(int i=0;i<than.Length;i+=3)for(int a=F(than[i]-1);a<=F(than[i]+1);a++)for(int b=F(than[i+1]-1);b<=F(than[i+1]+1);b++)Them(luoiThan,K(a,b),i);
    for(int e=0;e<duong.Length;e++){var d=duong[e];int n=d.p.Length/2;d.s=new float[n];for(int i=1;i<n;i++)d.s[i]=d.s[i-1]+new Vector2(d.p[i*2]-d.p[i*2-2],d.p[i*2+1]-d.p[i*2-1]).magnitude;d.dai=d.s[n-1];Them(nut,d.a,e);if(d.b!=d.a)Them(nut,d.b,e);}
  }
  static int F(float v)=>Mathf.FloorToInt(v/O);
  static void Them(Dictionary<int,List<int>> d,int k,int v){if(!d.TryGetValue(k,out var l))d[k]=l=new();l.Add(v);}
  // vỉa hè: lưới bit 0,5 m, nội suy để xe leo lề êm
  static byte[] he;static int hx,hy,hw,hh;public const float LE=.15f;
  static float O1(int i,int j){if(he==null||i<0||j<0||i>=hw||j>=hh)return 0;int n=j*hw+i;return(he[n>>3]>>(n&7))&1;}
  static float He(float x,float y){float a=(x-hx)*2-.5f,b=(y-hy)*2-.5f;int i=Mathf.FloorToInt(a),j=Mathf.FloorToInt(b);a-=i;b-=j;return LE*Mathf.Lerp(Mathf.Lerp(O1(i,j),O1(i+1,j),a),Mathf.Lerp(O1(i,j+1),O1(i+1,j+1),a),b);}
  /// Cầu Quay: mặt cầu 2,4 m, dài 64 m, hai đầu dốc 13 m (khớp với tools/unity/xuat_khu_pho.mjs)
  public static float Cao(float x,float y){float X=x-942.5f,Y=y-93.5f,c=Mathf.Cos(-.08f),s=Mathf.Sin(-.08f),u=Mathf.Abs(X*c+Y*s),v=Mathf.Abs(Y*c-X*s);if(v>=8.5f||u>=45||v>=6.8f&&u<39)return He(x,y);float h=u<32?2.45f:2.45f*(.5f+.5f*Mathf.Cos((u-32)/13*Mathf.PI));return v<5.5f||u<39?h:h*(1-(v-5.5f)/3);}
  public bool Trong(Vector2 p,float le=0)=>p.x>choi[0]+le&&p.x<choi[1]-le&&p.y>choi[2]+le&&p.y<choi[3]-le;
  /// Đẩy vòng tròn ra khỏi tường, bờ nước, thân cây. Trả về hướng đẩy (0 nếu không chạm).
  public Vector2 Day(ref Vector2 p,float r){
    Vector2 ra=Vector2.zero;float z=Cao(p.x,p.y);
    for(int lan=0;lan<3;lan++){bool cham=false;int k=K(F(p.x),F(p.y));
      if(luoi.TryGetValue(k,out var l))foreach(int i in l){int loai=(int)va[i+4];if(loai==1&&z>1||loai==2&&z<1||loai==0&&z>2)continue;
        Vector2 a=new(va[i],va[i+1]),b=new(va[i+2],va[i+3]),d=b-a;float t=Mathf.Clamp01(Vector2.Dot(p-a,d)/Mathf.Max(d.sqrMagnitude,1e-4f));Vector2 n=p-(a+d*t);float q=n.magnitude;if(q>=r||q<1e-4f)continue;n/=q;p+=n*(r-q);ra+=n;cham=true;}
      if(luoiThan.TryGetValue(k,out var m))foreach(int i in m){Vector2 n=p-new Vector2(than[i],than[i+1]);float q=n.magnitude,R=r+than[i+2];if(q>=R||q<1e-4f||z>1)continue;n/=q;p+=n*(R-q);ra+=n;cham=true;}
      if(!cham)break;}
    return ra.sqrMagnitude>0?ra.normalized:ra;}
  /// Khoảng trống từ a tới b trước khi gặp nhà (cho máy quay)
  public float Thoang(Vector2 a,Vector2 b){float L=(b-a).magnitude,best=L;int n=Mathf.CeilToInt(L/3);for(int s=0;s<=n;s++){var p=Vector2.Lerp(a,b,s/(float)n);if(!luoi.TryGetValue(K(F(p.x),F(p.y)),out var l))continue;foreach(int i in l){if(va[i+4]!=0)continue;Vector2 c=new(va[i],va[i+1]),d=new Vector2(va[i+2],va[i+3])-c,e=b-a;float w=e.x*d.y-e.y*d.x;if(Mathf.Abs(w)<1e-5f)continue;Vector2 q=c-a;float t=(q.x*d.y-q.y*d.x)/w,u=(q.x*e.y-q.y*e.x)/w;if(t>=0&&t<=1&&u>=0&&u<=1)best=Mathf.Min(best,t*L);}}return best;}
  public static Vector2 Tai(Duong d,float s,out Vector2 huong){int i=1;while(i<d.s.Length-1&&d.s[i]<s)i++;Vector2 a=new(d.p[i*2-2],d.p[i*2-1]),b=new(d.p[i*2],d.p[i*2+1]);float l=d.s[i]-d.s[i-1];huong=(b-a).normalized;return Vector2.LerpUnclamped(a,b,l>0?(s-d.s[i-1])/l:0);}
  public string Ten(Vector2 p){string t="";float m=14;foreach(var d in duong){if(string.IsNullOrEmpty(d.t))continue;for(int i=0;i+3<d.p.Length;i+=2){Vector2 a=new(d.p[i],d.p[i+1]),v=new Vector2(d.p[i+2],d.p[i+3])-a;float k=Mathf.Clamp01(Vector2.Dot(p-a,v)/Mathf.Max(v.sqrMagnitude,.01f)),q=(a+v*k-p).magnitude;if(q<m){m=q;t=d.t;}}}return t;}
  /// Góc lệch giữa hướng xe và tim đường gần nhất (rad); chỉ trả về khi xe đang chạy gần như dọc đường
  public bool Huong(Vector2 p,float h,out float lech){float m=7;lech=0;bool co=false;Vector2 d=new(Mathf.Cos(h),Mathf.Sin(h));foreach(var r in duong)for(int i=0;i+3<r.p.Length;i+=2){Vector2 a=new(r.p[i],r.p[i+1]);if(Mathf.Abs(a.x-p.x)>90||Mathf.Abs(a.y-p.y)>90)continue;Vector2 v=new Vector2(r.p[i+2],r.p[i+3])-a;float l=v.sqrMagnitude;if(l<.01f)continue;float q=(a+v*Mathf.Clamp01(Vector2.Dot(p-a,v)/l)-p).magnitude;if(q>=m||q>r.w/2+1)continue;v/=Mathf.Sqrt(l);if(Vector2.Dot(v,d)<0)v=-v;if(Vector2.Dot(v,d)<.82f)continue;m=q;co=true;lech=Mathf.Asin(Mathf.Clamp(d.x*v.y-d.y*v.x,-1,1));}return co;}
  /// Chỗ này có vướng tường, bờ nước, thân cây trong bán kính r không
  public bool Vuong(Vector2 p,float r){var q=p;return Day(ref q,r)!=Vector2.zero;}
  /// Từ a tới b có đi thẳng được không (không xuyên nhà, không băng qua kênh, thành cầu, rào)
  public bool Thong(Vector2 a,Vector2 b){float z=Cao(a.x,a.y),L=(b-a).magnitude;int n=Mathf.CeilToInt(L/4);for(int s=0;s<=n;s++){var p=Vector2.Lerp(a,b,n>0?s/(float)n:0);if(!luoi.TryGetValue(K(F(p.x),F(p.y)),out var l))continue;foreach(int i in l){int loai=(int)va[i+4];if(loai==1&&z>1||loai==2&&z<1||loai==0&&z>2)continue;Vector2 c=new(va[i],va[i+1]),d=new Vector2(va[i+2],va[i+3])-c,e=b-a;float w=e.x*d.y-e.y*d.x;if(Mathf.Abs(w)<1e-5f)continue;Vector2 q=c-a;float t=(q.x*d.y-q.y*d.x)/w,u=(q.x*e.y-q.y*e.x)/w;if(t>=0&&t<=1&&u>=0&&u<=1)return false;}}return true;}
  void Bam(Vector2 p,out int e,out float s){float m=1e9f;e=0;s=0;for(int j=0;j<duong.Length;j++){var d=duong[j];if(d.c>7)continue;for(int i=1;i<d.s.Length;i++){Vector2 a=new(d.p[i*2-2],d.p[i*2-1]),v=new Vector2(d.p[i*2],d.p[i*2+1])-a;float t=Mathf.Clamp01(Vector2.Dot(p-a,v)/Mathf.Max(v.sqrMagnitude,.01f)),q=(a+v*t-p).sqrMagnitude;if(q<m){m=q;e=j;s=d.s[i-1]+(d.s[i]-d.s[i-1])*t;}}}}
  /// Đường ngắn nhất theo mạng đường (đường một chiều đi ngược bị tính thêm); trả về độ dài mét và các điểm đi qua
  public float Tuyen(Vector2 a,Vector2 b,List<Vector2> ra=null){Bam(a,out int ea,out float sa);Bam(b,out int eb,out float sb);var A=duong[ea];var B=duong[eb];
    if(ea==eb){ra?.Add(Tai(A,sa,out _));if(ra!=null)Doan(A,sa,sb,ra);return Mathf.Abs(sa-sb);}
    var D=new Dictionary<int,float>{[A.a]=sa};D[A.b]=A.a==A.b?Mathf.Min(sa,A.dai-sa):A.dai-sa;var T=new Dictionary<int,(int n,int e)>();var mo=new List<int>(D.Keys);var xong=new HashSet<int>();float tot=1e9f;int dich=-1;
    while(mo.Count>0){int u=mo[0];foreach(int q in mo)if(D[q]<D[u])u=q;mo.Remove(u);float g=D[u];if(g>=tot)break;xong.Add(u);if(u==B.a&&g+sb<tot){tot=g+sb;dich=u;}if(u==B.b&&g+B.dai-sb<tot){tot=g+B.dai-sb;dich=u;}
      foreach(int e in nut[u]){var d=duong[e];if(d.c>7)continue;int w=d.a==u?d.b:d.a;if(xong.Contains(w))continue;bool thuan=(d.f&24)==0||(d.f&(d.a==u?8:16))!=0;float q=g+d.dai*(thuan?1:1.4f);if(!D.TryGetValue(w,out float cu)||q<cu){D[w]=q;T[w]=(u,e);if(!mo.Contains(w))mo.Add(w);}}}
    if(dich<0)return(a-b).magnitude*1.5f;
    if(ra!=null){var l=new List<(int n,int e)>();int u=dich;while(T.TryGetValue(u,out var q)){l.Add((u,q.e));u=q.n;}l.Reverse();ra.Add(Tai(A,sa,out _));Doan(A,sa,u==A.a&&(u!=A.b||sa<A.dai/2)?0:A.dai,ra);foreach(var(n,e)in l){var d=duong[e];bool xuoi=d.b==n;Doan(d,xuoi?0:d.dai,xuoi?d.dai:0,ra);}Doan(B,dich==B.a?0:B.dai,sb,ra);}
    return tot;}
  static void Doan(Duong d,float s,float t,List<Vector2> ra){float l=Mathf.Abs(t-s);int n=Mathf.Max(1,Mathf.CeilToInt(l/3));for(int i=1;i<=n;i++)ra.Add(Tai(d,Mathf.Lerp(s,t,i/(float)n),out _));}
  public static Vector3 U(Vector2 p,float z)=>new(p.x,z,p.y);
  public static Quaternion Q(float h)=>Quaternion.Euler(0,-h*Mathf.Rad2Deg,0);
}
