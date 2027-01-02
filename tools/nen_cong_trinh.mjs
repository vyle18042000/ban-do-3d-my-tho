// Nén lại mô hình công trình cho nhẹ đường tải: bỏ đỉnh trùng, bớt tam giác thừa trên mặt phẳng và tượng, lượng tử hóa + meshopt mức cao. Không đổi ảnh.
// Cần: npm i --no-save @gltf-transform/core@4 @gltf-transform/extensions@4 @gltf-transform/functions@4 meshoptimizer
// Chạy sau các tệp tools/blender/*.py: node tools/nen_cong_trinh.mjs [tên...]   (bỏ choMyTho, cauQuay vì mau_unity.py đọc lại chúng)
import fs from 'node:fs';import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS,KHRMeshQuantization,EXTMeshoptCompression} from '@gltf-transform/extensions';
import {dequantize,weld,simplify,reorder,quantize,prune,dedup} from '@gltf-transform/functions';import {MeshoptDecoder,MeshoptEncoder,MeshoptSimplifier} from 'meshoptimizer';
await Promise.all([MeshoptDecoder.ready,MeshoptEncoder.ready,MeshoptSimplifier.ready]);
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
// [tỉ lệ tam giác nhắm tới, sai lệch tối đa so với kích thước mô hình]
const MUC={thptNguyenDinhChieu:[.5,.0002],nhaTho:[.6,.0003],nhaBachCongTu:[.5,.0005],baoTangTienGiang:[.6,.0003],diLac:[.45,.0009],aDiDa:[.45,.0009],nietBan:[.45,.0009],thuKhoaHuan:[.6,.0009],nhaCo304:[.8,.0003],rapDinhTuong:[.8,.0003],tinhUy:[.8,.0002],nganHang:[.8,.0003],buuDien:[.8,.0002],nhaThoSan:[.7,.0003],vongXoayCau:[.8,.0005]};
const tam=d=>d.getRoot().listMeshes().flatMap(m=>m.listPrimitives()).reduce((s,p)=>s+(p.getIndices()?.getCount()||0)/3,0);
for(const k of process.argv.length>2?process.argv.slice(2):Object.keys(MUC)){const f='public/models/'+k+'.glb',a=fs.statSync(f).size,d=await io.read(f),t=tam(d),[ratio,error]=MUC[k];
  await d.transform(dequantize(),dedup(),weld(),simplify({simplifier:MeshoptSimplifier,ratio,error,lockBorder:false}),prune({keepAttributes:true}),reorder({encoder:MeshoptEncoder,target:'size'}),quantize({quantizePosition:14,quantizeNormal:8,quantizeTexcoord:12}));
  d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.FILTER});const b=await io.writeBinary(d);if(b.length<a)fs.writeFileSync(f,b);console.log(k,t,'→',tam(d),'tam giác,',a>>10,'→',b.length>>10,'KB')}
