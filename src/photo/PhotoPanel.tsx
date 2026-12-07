import { useRef, useState } from 'react';
import { Image, Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Item } from '../lib/types.ts';
import type { PhotoSource, PreparedPhoto } from './contracts.ts';
import { choosePhoto } from './choosePhoto.ts';
import { pickerPort } from './pickerAdapter.ts';
import { resizePhoto } from './resizePhoto.ts';
import { uploadPhoto } from './uploadPhoto.ts';
export function PhotoPanel({item}: {item: Item}) {
 const [saved,setSaved]=useState(item.photo),[prepared,setPrepared]=useState<PreparedPhoto|null>(null);
 const [notice,setNotice]=useState('Выберите изображение для этой находки.'),[busy,setBusy]=useState(false),[settings,setSettings]=useState(false);
 const lock=useRef(false);
 async function choose(source: PhotoSource){
  if(lock.current)return;lock.current=true;setBusy(true);setSettings(false);
  try{
   const result=await choosePhoto(source,pickerPort);
   if(result.kind==='denied'){setSettings(!result.canAskAgain);setNotice(result.canAskAgain?'Камера недоступна. Можно повторить запрос или выбрать из галереи.':'Доступ к камере запрещён. Откройте настройки или выберите из галереи.');return;}
   if(result.kind==='cancelled'){setNotice('Выбор отменён. Предыдущее изображение оставлено.');return;}
   setNotice('Готовим JPEG…');const image=await resizePhoto(result.asset);setPrepared(image);
   setNotice(`JPEG готов: ${image.width} × ${image.height} px, ${Math.ceil(image.bytes/1024)} КиБ. Пока не отправлен.`);
  }catch(error){setNotice(error instanceof Error?error.message:'Изображение не получено. Повторите выбор.');}
  finally{lock.current=false;setBusy(false);}
 }
 async function send(){if(!prepared||lock.current)return;lock.current=true;setBusy(true);setNotice('Отправляем фото…');try{const updated=await uploadPhoto(item._id,prepared);setSaved(updated.photo);setPrepared(null);setNotice('Фото сохранено. Откройте карточку заново, чтобы проверить результат.');}catch(error){setNotice(error instanceof Error?error.message:'Ошибка отправки. Повтор доступен.');}finally{lock.current=false;setBusy(false);}}
 const button=(label:string,action:()=>void,secondary=false,disabled=busy)=><Pressable key={label} accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} onPress={action} style={[s.button,secondary&&s.secondary,disabled&&s.disabled]}><Text style={[s.buttonText,secondary&&s.secondaryText]}>{label}</Text></Pressable>;
 return <View style={s.card}>
  <Text style={s.title}>Фото находки</Text>
  <Text style={s.text}>Снимайте только предмет. Уберите из кадра лица, документы и номера карт. Камера запрашивается после нажатия; из галереи выбирается один снимок.</Text>
  <View style={s.row}>{button('Снять фото',()=>void choose('camera'),true)}{button('Выбрать из галереи',()=>void choose('gallery'),true)}</View>
  {settings&&Platform.OS!=='web'&&button('Открыть настройки',()=>{void Linking.openSettings().catch(()=>setNotice('Откройте настройки приложения вручную.'));},true)}
  <Text style={s.notice} accessibilityLiveRegion="polite">{notice}</Text>
  {prepared&&<View style={s.group}><Text style={s.label}>Предпросмотр: ещё не отправлено</Text><Image style={s.image} resizeMode="contain" source={{uri:prepared.uri}} accessibilityLabel="Предпросмотр выбранной находки" />{button('Отправить фото',()=>void send())}{button('Убрать выбранное',()=>{setPrepared(null);setNotice('Выбранное изображение убрано. Сохранённое фото не менялось.');},true)}</View>}
  {saved?<View style={s.group}><Text style={s.label}>Сохранённое фото</Text><Image style={s.image} resizeMode="contain" source={{uri:'data:image/jpeg;base64,'+saved.base64}} accessibilityLabel="Сохранённая фотография находки" /><Text style={s.text}>{saved.width} × {saved.height} px · {Math.ceil(saved.bytes/1024)} КиБ</Text></View>:<Text style={s.text}>Сохранённого фото пока нет.</Text>}
  <Text style={s.hint}>JPEG до 800 px по длинной стороне и до 300 КиБ. Перед отправкой удаляются служебные метаданные; сервер повторяет очистку. Видимые данные в кадре автоматически не скрываются.</Text>
 </View>;
}
const s=StyleSheet.create({card:{backgroundColor:'#fff',borderColor:'#b8c6d8',borderWidth:1,borderRadius:14,padding:20,gap:14,marginVertical:12,width:'100%',maxWidth:760,alignSelf:'center'},title:{fontSize:24,fontWeight:'700',color:'#30448c'},text:{fontSize:16,lineHeight:23,color:'#18233f'},hint:{fontSize:14,lineHeight:21,color:'#52627b'},notice:{fontSize:16,lineHeight:24,color:'#18233f'},label:{fontSize:16,fontWeight:'700',color:'#18233f'},row:{flexDirection:'row',flexWrap:'wrap',gap:12},group:{gap:12},image:{width:'100%',height:280,backgroundColor:'#f5f8fc',borderRadius:10},button:{backgroundColor:'#30448c',padding:13,minHeight:48,borderRadius:8,justifyContent:'center'},buttonText:{fontSize:16,color:'#fff',fontWeight:'700',textAlign:'center'},secondary:{backgroundColor:'#fff',borderWidth:1,borderColor:'#30448c'},secondaryText:{color:'#30448c'},disabled:{opacity:0.5}});
