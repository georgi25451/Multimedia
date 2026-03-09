//preluarea elementelor
let canvas=document.getElementById("canvas");
let context=canvas.getContext("2d");

let btn0=document.getElementById("btn0"); //buton pt incarcare imagine
let fileInput=document.getElementById("fileInput"); //control input pt incarcare imagine

let btn1=document.getElementById("btn1"); //buton pt salvare
let btn2=document.getElementById("btn2"); //buton pt crop
let btn3=document.getElementById("btn3"); //buton pt stergere selectiei
let btn4=document.getElementById("btn4"); //buton pt efecte
let btn5=document.getElementById("btn5"); //buton pt scriere text
let btn6=document.getElementById("btn6"); //buton pt scalare imagine

let origImageData=null;

context.fillStyle="rgba(0, 0, 0, 0.4)";
context.font="16px Arial";
context.textAlign="center";
context.textBaseline="middle";
context.fillText("Incarca o imagine folosind drag and drop", canvas.width/2, canvas.height/2);


//1)incarcare imagine prin control input
btn0.addEventListener("click", ()=>{
   fileInput.click();
});
fileInput.addEventListener("change", (ev)=>{

    let fisier=ev.target.files[0];

    if(!fisier) return;
    if(!fisier.type.startsWith("image/"))
    {
        console.log("Puteti incarca doar imagini");
        return;
    }

    let reader=new FileReader();
    reader.onload=function()
    {
        let img=document.createElement("img");
        img.onload=function ()
        {
            const maxWidth=800;
            const maxHeight=600;

            let scale=Math.min(maxWidth/img.width, maxHeight/img.height);

            let newH=img.height*scale;
            let newW=img.width*scale;

            canvas.width=newW;
            canvas.height=newH;

            context.clearRect(0, 0, canvas.width, canvas.height);
            context.drawImage(img, 0, 0, newW, newH);

            origImageData=context.getImageData(0, 0, canvas.width, canvas.height);

            x1=0;
            y1=0;
            x2=newW;
            y2=newH;

           
            deseneazaSelectie(x1, y1, x2, y2);
        }

        img.src=reader.result;
    }

    reader.readAsDataURL(fisier);
});
//1) drag and drop pt o imagine
//functie care permite drop ul fisierelor pe canvas 

function dragoverHandler(ev)
{
    ev.preventDefault();
}
canvas.addEventListener("dragover", dragoverHandler);
function dropHandler(ev)
{
    ev.preventDefault();
    let fisier=ev.dataTransfer.files[0];

    
    if(!fisier.type.startsWith("image/"))
    {
        console.log("Puteti incarca doar imagini");
        return;
    }

    let reader=new FileReader();
    reader.onload=function()
    {
        let img=document.createElement("img");
        img.onload=function ()
        {
            const maxWidth=800;
            const maxHeight=600;

            let scale=Math.min(maxWidth/img.width, maxHeight/img.height);

            let newH=img.height*scale;
            let newW=img.width*scale;

            canvas.width=newW;
            canvas.height=newH;

            context.clearRect(0, 0, canvas.width, canvas.height);
            context.drawImage(img, 0, 0, newW, newH);

            origImageData=context.getImageData(0, 0, canvas.width, canvas.height);

            x1=0;
            y1=0;
            x2=canvas.width;
            y2=canvas.height;

            
            deseneazaSelectie(x1, y1, x2, y2);
        }

        img.src=reader.result;
    }

    reader.readAsDataURL(fisier);
}
canvas.addEventListener("drop", dropHandler);

btn1.addEventListener("click", ()=>{

    let link=document.createElement("a");
    link.href=canvas.toDataURL("image/png");
    link.download="imagine_editata.png";
    link.click();
});


//2) selectia folosind mousemove-mousedown
//variabile utilizate:
let x1=0, y1=0;
let x2=0, y2=0;
let mouse_left=0;
let deseneaza=false;

function deseneazaSelectie(x1, y1, x2, y2)
{
    if(!origImageData) return;

    context.putImageData(origImageData, 0, 0);
    let x=Math.min(x1, x2); //alegem coordonata din stanga
    let y=Math.min(y1, y2); //alegem coordonata de sus
    let w=Math.abs(x2-x1); //latimea selectiei
    let h=Math.abs(y2-y1); //inaltimea selectiei

    context.fillStyle="rgba(25, 25, 236, 0.15)";
    context.fillRect(x, y, w, h);

    context.setLineDash([6, 3]);
    context.strokeStyle="black";
    context.strokeRect(x, y, w, h);
    context.setLineDash([]);
}

canvas.onmousedown=function(e)
{
   if(e.button==mouse_left)
   {
    let rect=canvas.getBoundingClientRect(); //preia poz si dim canvasului in pagina, in pixeli adica
    let mouseX=e.clientX-rect.left; //x-ul mouseului din interiorul canvasului
    let mouseY=e.clientY-rect.top;

    let x=Math.min(x1, x2);
    let y=Math.min(y1, y2);
    let w=Math.abs(x2-x1);
    let h=Math.abs(y2-y1);


    if(e.shiftKey && mouseX>=x && mouseX<=x+w
        && mouseY>=y && mouseY<=y+h 
    )
    {
        seMisca=true;
        offsetX=mouseX-x;
        offsetY=mouseY-y;
        return;
    }

    x1=mouseX;
    y1=mouseY;

     deseneaza=true;
     deseneazaSelectie(x1, y1, x1, y1);
 
  
   }

 
     
}

canvas.onmousemove=function(e)
{
    let rect=canvas.getBoundingClientRect();
    let mouseX=e.clientX-rect.left;
    let mouseY=e.clientY-rect.top;

  

    if(seMisca==true)
    {
        let w=Math.abs(x2-x1);
        let h=Math.abs(y2-y1);

        x1=mouseX-offsetX;
        y1=mouseY-offsetY;
        x2=x1+w;
        y2=y1+h;
        deseneazaSelectie(x1, y1, x2, y2);
        
    }
    
    if(deseneaza==true)
    {
       x2=mouseX;
       y2=mouseY;

        deseneazaSelectie(x1, y1, x2, y2);
       
    }
}

canvas.onmouseup=function(e)
{
    seMisca=false;
    deseneaza=false;
    let rect=canvas.getBoundingClientRect();
    x2=e.clientX-rect.left;
    y2=e.clientY-rect.top;

   

}


//3) crop pe imagine
btn2.addEventListener("click", ()=>{
   if(!origImageData) return;

   //preluam coordonatele selectiei:
   let x=Math.min(x1, x2);
   let y=Math.min(y1, y2);
   let w=Math.abs(x2-x1);
   let h=Math.abs(y2-y1);

   //preluam pixelii 
   let imgSelectata=context.getImageData(x, y, w, h);

   canvas.width=w;
   canvas.height=h;

   context.putImageData(imgSelectata, 0, 0);

   origImageData=context.getImageData(0, 0, w, h);
   x1=y1=x2=y2=0;
});

//4) aplicare efecte alese de utilizator
btn4.addEventListener("click", ()=>{
    if(!origImageData) return;

   //preluam coordonatele selectiei:
   let x=Math.min(x1, x2);
   let y=Math.min(y1, y2);
   let w=Math.abs(x2-x1);
   let h=Math.abs(y2-y1);

   let efect=document.getElementById("select").value;

   let imgSelectat=context.getImageData(x, y, w, h);
   let pixeli=imgSelectat.data;

   for(let i=0; i<pixeli.length; i+=4)
   {
    let r=pixeli[i];
    let g=pixeli[i+1];
    let b=pixeli[i+2];

    if(efect=="grayscale")
    {
        let medie=(r+g+b)/3;
        pixeli[i]=pixeli[i+1]=pixeli[i+2]=medie;
    }

    if(efect=="brightness")
    {
        pixeli[i]=Math.min(255, r+40);
        pixeli[i+1]=Math.min(255, g+40);
        pixeli[i+2]=Math.min(255, b+40);
    }

    if(efect=="darker")
    {
        pixeli[i]=Math.max(0, r-40);
        pixeli[i+1]=Math.max(0, g-40);
        pixeli[i+2]=Math.max(0, b-40);

    }

    if(efect=="vintage")
    {
        let nr=0.393*r+0.769*g+0.189*b;
        let ng=0.359*r+0.686*g+0.168*b;
        let nb=0.272*r+0.543*g+0.131*b;

        pixeli[i]=nr;
        pixeli[i+1]=ng;
        pixeli[i+2]=nb;
    }

    if(efect=="inversare-culori")
    {
        pixeli[i]=255-r;
        pixeli[i+1]=255-g;
        pixeli[i+2]=255-b;
    }

   }

   context.putImageData(imgSelectat, x, y);
   origImageData=context.getImageData(0, 0, canvas.width, canvas.height);

});


//5)scalare imagine cu pastrarea proportiilor
btn6.addEventListener("click", ()=>{
   if(!origImageData) return;

   let newWidth=parseInt(document.getElementById("newWidth").value);
   let newHeight=parseInt(document.getElementById("newHeight").value);

   let oldWidth=canvas.width;
   let oldHeight=canvas.height;

   let factor=oldWidth/oldHeight;
   if(newWidth && !newHeight)
   {
      newHeight=Math.round(newWidth/factor);
      document.getElementById("newHeight").value=newHeight;
   }

   if(!newWidth && newHeight)
    {
       newWidth=Math.round(newHeight*factor);
       document.getElementById("newWidth").value=newWidth;
    }

    if(!newHeight && !newWidth)
    {
        console.log("introduceti dimensiuni");
        return;
    }

    let canvasTemporar=document.createElement("canvas");
    let contextTemporar=canvasTemporar.getContext("2d");

    canvasTemporar.width=newWidth;
    canvasTemporar.height=newHeight;

    contextTemporar.drawImage(canvas, 0, 0, newWidth, newHeight);

    canvas.width=newWidth;
    canvas.height=newHeight;
    context.drawImage(canvasTemporar, 0, 0);

    origImageData=context.getImageData(0, 0, newWidth, newHeight);

    x1=0, y1=0;
    x2=newWidth, y2=newHeight;


});

//6)adaugare text pe imagine
let currentOffset=50;
btn5.addEventListener("click", ()=>{
    if(!origImageData) return;

    let text=document.getElementById("textInput").value;
    let marime=parseInt(document.getElementById("textSize").value);
    let culoare=document.getElementById("textColor").value;

    if(text.trim()==="")
    {
        console.log("Introduceti un text");
        return;
    }

    context.font=`${marime}px Arial`;
    context.fillStyle=culoare;
    context.textAlign="center";
    context.textBaseline="middle";

    let xImg=canvas.width/2;

    context.fillText(text, xImg, currentOffset);
    currentOffset+=marime+10;

    origImageData=context.getImageData(0, 0, canvas.width, canvas.height);

  document.getElementById("textInput").value="";
  document.getElementById("textSize").value="30";
  document.getElementById("textColor").value="black";
    

});

//7)histograma

//8)mouse-shift 
let seMisca=false;
let offsetX=0;
let offsetY=0;

//9) stergere selectie
btn3.addEventListener("click", ()=>{
    if(!origImageData) return;

    //preluam coordonatele selectiei:
    let x=Math.min(x1, x2);
    let y=Math.min(y1, y2);
    let w=Math.abs(x2-x1);
    let h=Math.abs(y2-y1);
 
    let imgSelectat=context.getImageData(x, y, w, h);
    let pixeli=imgSelectat.data;

    for(let i=0; i<pixeli.length; i+=4)
    {
        pixeli[i]=255;
        pixeli[i+1]=255;
        pixeli[i+2]=255;
    }

    context.putImageData(imgSelectat, x, y);
    origImageData=context.getImageData(0, 0, canvas.width, canvas.height);


})
