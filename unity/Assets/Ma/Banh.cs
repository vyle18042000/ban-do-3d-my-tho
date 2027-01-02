using UnityEngine;
/// Bánh xe quay theo quãng đường thật chia cho bán kính; bánh trước đánh lái. Chỉ là phần nhìn, không ảnh hưởng va chạm.
public class Banh:MonoBehaviour{
  public Transform[] b;public float[] r;public int truoc=1;float s;
  public void Buoc(float v,float gocLai,float dt){if(b==null)return;s+=v*dt;for(int i=0;i<b.Length;i++)b[i].localRotation=Quaternion.Euler(0,i<truoc?-gocLai:0,0)*Quaternion.Euler(0,0,-s/r[i]*Mathf.Rad2Deg%360);}
}
